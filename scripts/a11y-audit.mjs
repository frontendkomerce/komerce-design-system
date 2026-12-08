/**
 * Accessibility gate: serves the 5 built framework docs apps (apps/docs-{react,vue3,vue2,svelte,angular}),
 * opens every component page in headless Chrome, and runs axe-core (WCAG 2.x A/AA) on `.docs-demo-box`.
 * Usage: node scripts/a11y-audit.mjs [--components A,B] [--enforce]
 * Report: var/audit/a11y.json (repo root). --enforce exits 1 on serious/critical violations
 * (color-contrast is report-only: token colours are fixed in Figma, Q10).
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REPORT = process.env.KD_AUDIT_REPORT || join(ROOT, 'var/audit/a11y.json');
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRAMEWORKS = [
  { id: 'react', label: 'React' },
  { id: 'vue3', label: 'Vue 3' },
  { id: 'vue2', label: 'Vue 2' },
  { id: 'svelte', label: 'Svelte' },
  { id: 'angular', label: 'Angular' },
];
const BLOCKING = new Set(['serious', 'critical']);
const REPORT_ONLY_RULES = new Set(['color-contrast']);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const CDP_TIMEOUT_MS = Number(process.env.KD_CDP_TIMEOUT_MS) || 20000;
const CDP_STARTUP_TIMEOUT_MS = Number(process.env.KD_CDP_STARTUP_TIMEOUT_MS) || CDP_TIMEOUT_MS;
const CDP_NAV_TIMEOUT_MS = Number(process.env.KD_CDP_NAV_TIMEOUT_MS) || CDP_TIMEOUT_MS;
const CDP_EVAL_TIMEOUT_MS = Number(process.env.KD_CDP_EVAL_TIMEOUT_MS) || CDP_TIMEOUT_MS;
const AUDIT_SETTLE_MS = process.env.KD_AUDIT_SETTLE_MS !== undefined ? Number(process.env.KD_AUDIT_SETTLE_MS) : 2500;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function withTimeout(promise, ms, label, onTimeout) {
  let timer;
  const timeout = new Promise((_, rej) => {
    timer = setTimeout(() => {
      try { onTimeout?.(); } catch {}
      rej(new Error(`CDP timed out after ${ms}ms (${label})`));
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function componentPages(filter) {
  const dir = join(ROOT, 'packages/docs-content/content/components');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const raw = readFileSync(join(dir, f), 'utf8');
      const titleMatch = raw.match(/^title:\s*(.+)$/m);
      const name = titleMatch ? titleMatch[1].trim().replace(/^["']|["']$/g, '') : slug;
      return { slug, name };
    })
    .filter((p) => !filter || filter.has(p.name) || filter.has(p.slug));
}

function serveDocsApps() {
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
    const match = pathname.match(/^\/(react|vue3|vue2|svelte|angular)(\/.*)?$/);
    if (!match) { res.writeHead(404).end(); return; }
    const distDir = join(ROOT, `apps/docs-${match[1]}/dist`);
    const sub = (match[2] || '/').replace(/^\/+/, '');
    let file = join(distDir, sub || 'index.html');
    if (!file.startsWith(distDir)) { res.writeHead(403).end(); return; }
    if (!existsSync(file) || !extname(file)) {
      file = join(distDir, 'index.html');
    }
    if (!existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

async function launchChrome(timeoutMs = CDP_STARTUP_TIMEOUT_MS) {
  if (!existsSync(CHROME)) throw new Error(`STOP: Chrome not found at ${CHROME}; set CHROME_BIN`);
  const profile = mkdtempSync(join(tmpdir(), 'kd-a11y-'));
  // Chrome refuses to start as root (CI containers) unless its sandbox is off.
  const rootOnly = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
  const proc = spawn(CHROME, ['--headless=new', ...rootOnly, '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await withTimeout(
    new Promise((res, rej) => {
      let buf = '';
      proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//); if (m) res(Number(m[1])); });
      proc.on('exit', () => rej(new Error('Chrome exited before DevTools was ready')));
    }),
    timeoutMs,
    'chrome startup',
    () => { try { proc.kill('SIGKILL'); } catch {} }
  );
  return {
    port,
    stop: async () => {
      proc.kill('SIGKILL');
      await new Promise((r) => proc.once('exit', r));
      try { rmSync(profile, { recursive: true, force: true }); } catch {}
    },
  };
}

function cdpSocket(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let seq = 0;
  const pending = new Map();
  const events = [];
  const open = new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('CDP socket failed')); });
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.rej(new Error(msg.error.message));
      else p.res(msg.result);
    } else if (msg.method) {
      for (let i = events.length - 1; i >= 0; i--) {
        if (events[i].method === msg.method) events.splice(i, 1)[0].res(msg.params);
      }
    }
  };
  const closePending = (reason) => {
    for (const p of pending.values()) p.rej(new Error(reason));
    pending.clear();
    for (const e of events.splice(0)) e.rej(new Error(reason));
  };
  ws.onclose = () => closePending('CDP socket closed');
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++seq;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (method) => new Promise((res, rej) => events.push({ method, res, rej }));
  return {
    ready: open,
    send: (method, params, timeoutMs = CDP_TIMEOUT_MS) => withTimeout(send(method, params), timeoutMs, method, () => { try { ws.close(); } catch {} }),
    once: (method, timeoutMs = CDP_NAV_TIMEOUT_MS) => withTimeout(once(method), timeoutMs, method, () => { try { ws.close(); } catch {} }),
    close: () => ws.close(),
  };
}

async function openTab(port, url, { component = '' } = {}) {
  const target = await withTimeout(
    fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json()),
    CDP_TIMEOUT_MS,
    `openTab ${component || url}`
  );
  const cdp = cdpSocket(target.webSocketDebuggerUrl);
  await withTimeout(cdp.ready, CDP_TIMEOUT_MS, `ws open ${component || url}`);
  await cdp.send('Page.enable', {}, CDP_NAV_TIMEOUT_MS);
  const loaded = cdp.once('Page.loadEventFired', CDP_NAV_TIMEOUT_MS);
  await cdp.send('Page.navigate', { url }, CDP_NAV_TIMEOUT_MS);
  await loaded;
  return {
    evaluate: async (expression, context = '') => {
      const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, CDP_EVAL_TIMEOUT_MS);
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || context);
      return r.result?.value;
    },
    close: async () => {
      cdp.close();
      await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
    },
  };
}

function auditExpression(axeSource) {
  return `(async () => {
    if (!window.axe) window.eval(${JSON.stringify(axeSource)});
    const boxes = [...document.querySelectorAll('.docs-demo-box')];
    if (boxes.length === 0) return { error: 'no .docs-demo-box found' };
    const res = await window.axe.run({ include: [['.docs-demo-box']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return { violations: res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, target: v.nodes[0]?.target?.join(' '), html: v.nodes[0]?.html?.slice(0, 240), why: v.nodes[0]?.failureSummary?.slice(0, 400) })) };
  })()`;
}

async function auditPage(port, url, label, axeSource) {
  let tab;
  try {
    tab = await openTab(port, url, { component: label });
    await sleep(AUDIT_SETTLE_MS);
    return await tab.evaluate(auditExpression(axeSource), label);
  } catch (err) {
    return { error: String(err.message || err) };
  } finally {
    await tab?.close();
  }
}

// A CDP timeout on a page that otherwise audits in under a second was seen twice in about 2,000 page
// audits (different components, never reproduced alone). The page gets one fresh tab before it counts as
// blocking, so a component that really hangs still fails, and the retry stays visible in the report.
const isCdpTimeout = (r) => typeof r.error === 'string' && r.error.startsWith('CDP timed out');

async function auditComponent(port, origin, { slug, name }, axeSource) {
  const out = {};
  // One tab at a time on purpose: parallel pages would compete for the CPU and skew the audit.
  /* oxlint-disable no-await-in-loop */
  for (const fw of FRAMEWORKS) {
    const url = `${origin}/${fw.id}/components/${slug}`;
    const label = `${name}/${fw.id}`;
    const first = await auditPage(port, url, label, axeSource);
    out[fw.label] = isCdpTimeout(first) ? { ...(await auditPage(port, url, label, axeSource)), retriedAfter: first.error } : first;
  }
  /* oxlint-enable no-await-in-loop */
  return { [name]: out };
}

function summarize(results) {
  let blocking = 0;
  const lines = [];
  for (const [name, byFw] of Object.entries(results)) {
    for (const [fw, r] of Object.entries(byFw)) {
      if (r.retriedAfter) lines.push(`retry    ${name} [${fw}] after: ${r.retriedAfter}`);
      if (r.error) { blocking += 1; lines.push(`ERROR ${name} [${fw}]: ${r.error}`); continue; }
      for (const v of r.violations || []) {
        const reportOnly = REPORT_ONLY_RULES.has(v.id);
        if (BLOCKING.has(v.impact) && !reportOnly) blocking += 1;
        lines.push(`${(reportOnly ? 'report' : v.impact).padEnd(8)} ${name} [${fw}] ${v.id} (${v.nodes}) ${v.target || ''}`);
      }
    }
  }
  return { blocking, lines };
}

async function main() {
  const args = process.argv.slice(2);
  const filterArg = args.includes('--components') ? args[args.indexOf('--components') + 1] : '';
  const filter = filterArg ? new Set(filterArg.split(',')) : null;
  for (const fw of FRAMEWORKS) {
    const dist = join(ROOT, `apps/docs-${fw.id}/dist/index.html`);
    if (!existsSync(dist)) throw new Error(`STOP: ${fw.id} docs not built; run \`make docs-build\` first`);
  }
  const toolchainRequire = createRequire(join(ROOT, 'tools/toolchain/package.json'));
  const axeSource = readFileSync(toolchainRequire.resolve('axe-core/axe.min.js'), 'utf8');
  const server = await serveDocsApps();
  const chrome = await launchChrome();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const results = {};
  try {
    // oxlint-disable-next-line no-await-in-loop -- components share one Chrome, audited one after another
    for (const p of componentPages(filter)) Object.assign(results, await auditComponent(chrome.port, origin, p, axeSource));
  } finally {
    await chrome.stop();
    server.close();
  }
  mkdirSync(dirname(REPORT), { recursive: true });
  writeFileSync(REPORT, `${JSON.stringify(results, null, 2)}\n`);
  const { blocking, lines } = summarize(results);
  lines.forEach((l) => console.log(l));
  console.log(`[a11y-audit] ${Object.keys(results).length} components, ${blocking} blocking (serious/critical or error). Report: ${REPORT}`);
  if (args.includes('--enforce') && blocking > 0) process.exit(1);
}

main().catch((err) => { console.error(err.message || err); process.exit(1); });

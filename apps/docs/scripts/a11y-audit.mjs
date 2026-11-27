/**
 * Accessibility gate: serves the built docs, opens every component preview in headless Chrome
 * and runs axe-core (WCAG 2.x A/AA) on the preview canvas for each framework tab.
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

const DOCS = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(DOCS, '.vitepress/dist');
const REPORT = process.env.KD_AUDIT_REPORT || resolve(DOCS, '../../var/audit/a11y.json');
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FRAMEWORK_LABELS = /^(React|Vue 3|Vue 2|Svelte|Angular)$/;
const BLOCKING = new Set(['serious', 'critical']);
// Colour pairs come from Figma tokens; they are reported but fixed in Figma, not in the library (Q10).
const REPORT_ONLY_RULES = new Set(['color-contrast']);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const CDP_TIMEOUT_MS = Number(process.env.KD_CDP_TIMEOUT_MS) || 20000;
const CDP_STARTUP_TIMEOUT_MS = Number(process.env.KD_CDP_STARTUP_TIMEOUT_MS) || CDP_TIMEOUT_MS;
const CDP_NAV_TIMEOUT_MS = Number(process.env.KD_CDP_NAV_TIMEOUT_MS) || CDP_TIMEOUT_MS;
const CDP_EVAL_TIMEOUT_MS = Number(process.env.KD_CDP_EVAL_TIMEOUT_MS) || CDP_TIMEOUT_MS;
const AUDIT_SETTLE_MS = process.env.KD_AUDIT_SETTLE_MS !== undefined ? Number(process.env.KD_AUDIT_SETTLE_MS) : 4000;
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

function previewPages(filter) {
  const dir = join(DOCS, 'components');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ page: `/components/${f.replace(/\.md$/, '.html')}`, name: readFileSync(join(dir, f), 'utf8').match(/<ComponentPreview name="([A-Za-z]+)"/)?.[1] }))
    .filter((p) => p.name && (!filter || filter.has(p.name)));
}

function serveDist() {
  const server = createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = join(DIST, url.endsWith('/') ? `${url}index.html` : url);
    if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;
    if (!file.startsWith(DIST) || !existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

async function launchChrome(timeoutMs = CDP_STARTUP_TIMEOUT_MS) {
  if (!existsSync(CHROME)) throw new Error(`STOP: Chrome not found at ${CHROME}; set CHROME_BIN`);
  const profile = mkdtempSync(join(tmpdir(), 'kd-a11y-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const port = await withTimeout(
    new Promise((res, rej) => {
      let buf = '';
      proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//); if (m) res(Number(m[1])); });
      proc.on('exit', () => rej(new Error('Chrome exited before DevTools was ready')));
    }),
    timeoutMs,
    'Chrome DevTools startup',
    () => proc.kill('SIGKILL')
  );
  const stop = async () => {
    const exited = new Promise((r) => proc.once('exit', r));
    proc.kill();
    await Promise.race([exited, sleep(5000)]);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  };
  return { port, stop };
}

async function openTab(port, url, { component = url, navTimeoutMs = CDP_NAV_TIMEOUT_MS, evalTimeoutMs = CDP_EVAL_TIMEOUT_MS } = {}) {
  const navCtrl = new AbortController();
  const target = await withTimeout(
    fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT', signal: navCtrl.signal }).then((r) => r.json()),
    navTimeoutMs,
    `navigation for ${component} [${url}]`,
    () => navCtrl.abort()
  );
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await withTimeout(
    new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', () => rej(new Error(`CDP WebSocket error for ${component} [${url}]`)), { once: true });
    }),
    navTimeoutMs,
    `WebSocket connect for ${component} [${url}]`,
    () => { try { ws.close(); } catch {} }
  );
  const pending = new Map();
  let seq = 0;
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); pending.get(m.id)?.res(m); pending.delete(m.id); });
  ws.addEventListener('close', () => {
    for (const [id, entry] of pending) {
      entry.rej(new Error(`CDP WebSocket closed during ${entry.label}`));
      pending.delete(id);
    }
  });
  const send = (method, params = {}, targetLabel = 'page') => {
    const id = ++seq;
    const label = `${method} for ${component} [${targetLabel}]`;
    const call = new Promise((res, rej) => {
      pending.set(id, { res, rej, label });
      ws.send(JSON.stringify({ id, method, params }));
    });
    return withTimeout(call, evalTimeoutMs, label, () => pending.delete(id));
  };
  const evaluate = async (expression, targetLabel = 'page') => {
    const res = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, targetLabel);
    if (res.error) throw new Error(`CDP Runtime.evaluate error for ${component} [${targetLabel}]: ${res.error.message || JSON.stringify(res.error)}`);
    const exc = res.result?.exceptionDetails;
    if (exc) throw new Error(`CDP Runtime.evaluate exception for ${component} [${targetLabel}]: ${(exc.exception?.description || exc.text || 'evaluation failed').slice(0, 300)}`);
    return res.result?.result?.value;
  };
  return {
    evaluate,
    close: async () => {
      try { ws.close(); } catch {}
      const closeCtrl = new AbortController();
      await withTimeout(
        fetch(`http://127.0.0.1:${port}/json/close/${target.id}`, { signal: closeCtrl.signal }),
        navTimeoutMs,
        `close tab for ${component}`,
        () => closeCtrl.abort()
      ).catch(() => {});
    },
  };
}

const CARD = "document.querySelector('iframe')?.contentDocument";

function auditExpression(label, axeSource) {
  return `(async () => {
    const card = ${CARD};
    const tab = [...card.querySelectorAll('button')].find((b) => b.textContent.trim() === ${JSON.stringify(label)});
    tab.click();
    await new Promise((r) => setTimeout(r, 2500));
    const win = card.defaultView;
    if (!win.axe) win.eval(${JSON.stringify(axeSource)});
    const canvas = card.querySelector('[data-preview-canvas]');
    if (!canvas) return { error: 'preview canvas not found' };
    const res = await win.axe.run({ include: [['[data-preview-canvas]']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return { violations: res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, target: v.nodes[0]?.target?.join(' '), html: v.nodes[0]?.html?.slice(0, 240), why: v.nodes[0]?.failureSummary?.slice(0, 400) })) };
  })()`;
}

async function auditPage(port, origin, { page, name }, axeSource) {
  let tab;
  try {
    tab = await openTab(port, `${origin}${page}`, { component: name });
    await sleep(AUDIT_SETTLE_MS);
    const labels = await tab.evaluate(`[...new Set([...(${CARD}?.querySelectorAll('button') || [])].map((b) => b.textContent.trim()))]`, page);
    const frameworks = (labels || []).filter((l) => FRAMEWORK_LABELS.test(l));
    if (frameworks.length === 0) return { [name]: { [page]: { error: `no framework tabs rendered for ${name} [${page}]` } } };
    const out = {};
    for (const label of frameworks) {
      try { out[label] = await tab.evaluate(auditExpression(label, axeSource), label); } catch (err) { out[label] = { error: String(err.message || err) }; }
    }
    return { [name]: out };
  } catch (err) {
    return { [name]: { [page]: { error: String(err.message || err) } } };
  } finally {
    await tab?.close();
  }
}

function summarize(results) {
  let blocking = 0;
  const lines = [];
  for (const [name, byFw] of Object.entries(results)) {
    for (const [fw, r] of Object.entries(byFw)) {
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
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('STOP: docs not built; run `pnpm --dir apps/docs build` first');
  const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  const server = await serveDist();
  const chrome = await launchChrome();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const results = {};
  try {
    for (const p of previewPages(filter)) Object.assign(results, await auditPage(chrome.port, origin, p, axeSource));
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

#!/usr/bin/env node
/**
 * V0 Phase 2 Hostile-Host Computed Style Verifier (All 85 Public Components):
 * Builds apps/docs-vue2 against @km-design-system/vue2 + @km-design-system/vue2/styles.css,
 * serves /vue2/probe/clean and /vue2/probe/hostile in headless Chrome, verifies all 85
 * public components mount with [data-kd] roots, and compares computed styles + bounding boxes
 * of every element inside every [data-kd] root (including portaled AlertDialog on document.body).
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appDir, '../..');
const distDir = path.resolve(appDir, 'dist');
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const EXPECTED_COMPONENTS = [
  ...fs.readdirSync(path.join(repoRoot, 'src/components')).filter((f) => f.endsWith('.lite.tsx')).map((f) => f.replace(/\.lite\.tsx$/, '')),
  ...fs.readdirSync(path.join(repoRoot, 'src/icons')).filter((f) => f.endsWith('.lite.tsx')).map((f) => f.replace(/\.lite\.tsx$/, '')),
].sort();

// Build docs-vue2 using the real @km-design-system/vue2 package and @km-design-system/vue2/styles.css
execFileSync('pnpm', ['--dir', appDir, 'build'], { stdio: 'inherit' });

function startServer() {
  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'));
  const server = http.createServer((req, res) => {
    const rawUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    if (rawUrl.startsWith('/vue2/assets/')) {
      const rel = rawUrl.slice('/vue2/'.length);
      const file = path.join(distDir, rel);
      if (fs.existsSync(file)) {
        res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
        res.end(fs.readFileSync(file));
        return;
      }
    }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(indexHtml);
  });
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r(server)));
}

async function launchChrome() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kd-v0-chrome-'));
  const proc = spawn(
    CHROME,
    ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--window-size=1280,900', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  const port = await new Promise((res, rej) => {
    let buf = '';
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//);
      if (m) res(Number(m[1]));
    });
    proc.on('exit', () => rej(new Error('Chrome exited before DevTools ready')));
  });
  const stop = async () => {
    const exited = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await Promise.race([exited, new Promise((r) => setTimeout(r, 3000))]);
    fs.rmSync(profile, { recursive: true, force: true });
  };
  return { port, stop };
}

async function evaluateInTab(port, url, expression) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let seq = 0;
  const send = (method, params = {}) =>
    new Promise((r) => {
      const id = ++seq;
      const onMsg = (ev) => {
        const m = JSON.parse(ev.data);
        if (m.id === id) {
          ws.removeEventListener('message', onMsg);
          r(m);
        }
      };
      ws.addEventListener('message', onMsg);
      ws.send(JSON.stringify({ id, method, params }));
    });
  try {
    for (let i = 0; i < 50; i++) {
      const ready = await send('Runtime.evaluate', {
        expression: `Boolean(document.querySelector('[data-testid="v0-probe-root"]'))`,
        returnByValue: true,
      });
      if (ready.result?.result?.value === true) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    await new Promise((r) => setTimeout(r, 300));
    const res = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.result?.exceptionDetails) {
      throw new Error(res.result.exceptionDetails.exception?.description || res.result.exceptionDetails.text);
    }
    return res.result?.result?.value;
  } finally {
    ws.close();
    await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
  }
}

const COLLECT_STYLES_EXPR = `(() => {
  if (typeof document.getAnimations === 'function') {
    for (const anim of document.getAnimations()) {
      try {
        anim.pause();
        anim.currentTime = 0;
      } catch {}
    }
  }
  const PROPS = [
    // box
    'display', 'position', 'boxSizing', 'width', 'height', 'minWidth', 'minHeight', 'maxWidth',
    'flexDirection', 'alignItems', 'justifyContent', 'gap', 'rowGap', 'columnGap', 'flexShrink', 'zIndex',
    // font
    'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textAlign', 'textDecorationLine', 'textTransform', 'userSelect',
    // colors
    'color', 'backgroundColor', 'opacity', 'fill', 'stroke',
    // radius
    'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius',
    // padding & margin
    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
    // border, outline, shadow, cursor
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
    'borderTopStyle', 'borderRightStyle', 'borderBottomStyle', 'borderLeftStyle',
    'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
    'boxShadow', 'outlineStyle', 'outlineWidth', 'cursor'
  ];

  const snapRoots = (roots) => {
    const items = [];
    roots.forEach((root, rIdx) => {
      const compAttr = root.getAttribute('data-probe-component') || root.closest('[data-probe-component]')?.getAttribute('data-probe-component') || 'unknown';
      const rootId = root.getAttribute('data-probe-id') || root.id || (compAttr + '-root-' + rIdx);
      const nodes = [root, ...root.querySelectorAll('*')];
      nodes.forEach((el, nIdx) => {
        const cs = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const styles = {};
        for (const p of PROPS) styles[p] = cs[p];
        items.push({
          key: rootId + '::' + nIdx + '<' + el.tagName.toLowerCase() + '>',
          component: compAttr,
          rootId,
          tag: el.tagName.toLowerCase(),
          role: el.getAttribute('role') || null,
          className: typeof el.className === 'string' ? el.className : (el.getAttribute('class') || ''),
          rect: { width: Math.round(rect.width * 100) / 100, height: Math.round(rect.height * 100) / 100 },
          styles,
        });
      });
    });
    return items;
  };

  const roots = [...document.querySelectorAll('[data-kd]')];
  const compNodes = [...document.querySelectorAll('[data-probe-component]')];
  const mountedComponents = [...new Set(compNodes.filter((n) => n.hasAttribute('data-kd') || n.querySelector('[data-kd]')).map((n) => n.getAttribute('data-probe-component')))].sort();
  const htmlFontSize = window.getComputedStyle(document.documentElement).fontSize;
  const bodyColor = window.getComputedStyle(document.body).color;
  const sheets = [...document.querySelectorAll('style, link[rel="stylesheet"]')].map(s => s.id || s.getAttribute('href'));
  return {
    htmlFontSize,
    bodyColor,
    sheets,
    rootCount: roots.length,
    mountedComponents,
    elements: snapRoots(roots),
  };
})()`;

function diffSnapshots(cleanElements, hostileElements) {
  const byKey = new Map(cleanElements.map((e) => [e.key, e]));
  const diffs = [];
  for (const h of hostileElements) {
    const c = byKey.get(h.key);
    if (!c) {
      diffs.push({ key: h.key, component: h.component, prop: '__missing__', clean: null, hostile: 'present' });
      continue;
    }
    if (c.rect.width !== h.rect.width || c.rect.height !== h.rect.height) {
      diffs.push({
        key: h.key,
        component: h.component,
        prop: 'boundingBox',
        clean: `${c.rect.width}x${c.rect.height}`,
        hostile: `${h.rect.width}x${h.rect.height}`,
      });
    }
    for (const [prop, cVal] of Object.entries(c.styles)) {
      const hVal = h.styles[prop];
      if (cVal !== hVal) {
        diffs.push({ key: h.key, component: h.component, prop, clean: cVal, hostile: hVal });
      }
    }
  }
  return diffs;
}

const server = await startServer();
const chrome = await launchChrome();
const origin = `http://127.0.0.1:${server.address().port}`;

try {
  const cleanSnap = await evaluateInTab(chrome.port, `${origin}/vue2/probe/clean`, COLLECT_STYLES_EXPR);
  const hostileSnap = await evaluateInTab(chrome.port, `${origin}/vue2/probe/hostile`, COLLECT_STYLES_EXPR);
  const diffs = diffSnapshots(cleanSnap.elements, hostileSnap.elements);

  const mountedSet = new Set(cleanSnap.mountedComponents);
  const missingComponents = EXPECTED_COMPONENTS.filter((c) => !mountedSet.has(c));

  const report = {
    expectedComponentCount: EXPECTED_COMPONENTS.length,
    mountedComponentCount: cleanSnap.mountedComponents.length,
    missingComponents,
    clean: {
      htmlFontSize: cleanSnap.htmlFontSize,
      bodyColor: cleanSnap.bodyColor,
      sheets: cleanSnap.sheets,
      rootCount: cleanSnap.rootCount,
      elementCount: cleanSnap.elements.length,
    },
    hostile: {
      htmlFontSize: hostileSnap.htmlFontSize,
      bodyColor: hostileSnap.bodyColor,
      sheets: hostileSnap.sheets,
      rootCount: hostileSnap.rootCount,
      elementCount: hostileSnap.elements.length,
    },
    v0DiffCount: diffs.length,
    v0Diffs: diffs.slice(0, 50),
  };

  console.log(JSON.stringify(report, null, 2));

  if (missingComponents.length > 0 || diffs.length > 0) {
    process.exitCode = 1;
  }
} finally {
  await chrome.stop();
  server.close();
}

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TOOLCHAIN_ROOT, buildAngularPreview, importToolchain } from './framework-builds.mjs';

// Renders an Angular consumer component built from real library components in headless Chrome.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const esbuild = await importToolchain('esbuild');
const { transformAsync } = await importToolchain('@babel/core');
const { default: angularLinker } = await importToolchain('@angular/compiler-cli/linker/babel');
const { compileMitosis, getUtilsSource } = await import(pathToFileURL(path.join(repoRoot, 'packages/mitosis-compiler/dist/index.js')).href);
const CHROME_BIN = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const entrySource = (consumerName) => `import { createApplication } from "@angular/platform-browser";
import { createComponent, provideZonelessChangeDetection } from "@angular/core";
import Consumer from "./${consumerName}.js";

(async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
  const host = document.createElement("div");
  document.body.appendChild(host);
  const ref = createComponent(Consumer, { environmentInjector: app.injector, hostElement: host });
  app.attachView(ref.hostView);
  ref.changeDetectorRef.detectChanges();
  window.__NG_READY__ = true;
})().catch((err) => { window.__NG_ERROR__ = String(err && err.stack || err); });
`;

async function bundleAngularEntry(entryPath) {
  const bundle = await esbuild.build({
    entryPoints: [entryPath],
    bundle: true,
    format: 'esm',
    write: false,
    absWorkingDir: TOOLCHAIN_ROOT,
    nodePaths: [path.join(TOOLCHAIN_ROOT, 'node_modules'), path.join(repoRoot, 'node_modules')],
    plugins: [{
      name: 'angular-linker',
      setup(b) {
        b.onLoad({ filter: /[\\/]@angular[\\/].*\.m?js$/ }, async (args) => {
          const code = await fsp.readFile(args.path, 'utf-8');
          if (!code.includes('ɵɵngDeclare')) return { contents: code, loader: 'js' };
          const linked = await transformAsync(code, {
            filename: args.path,
            plugins: [angularLinker],
            babelrc: false,
            configFile: false,
            compact: false,
            sourceMaps: false,
          });
          return { contents: linked?.code ?? code, loader: 'js' };
        });
      },
    }],
  });
  return bundle.outputFiles[0].text;
}

async function evaluateInChrome(html, chromeProfile, expression) {
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  // Chrome refuses to start as root (CI containers) unless its sandbox is off.
  const rootOnly = process.getuid?.() === 0 ? ['--no-sandbox'] : [];
  const proc = spawn(
    CHROME_BIN,
    ['--headless=new', ...rootOnly, '--remote-debugging-port=0', `--user-data-dir=${chromeProfile}`, '--no-first-run', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  try {
    const port = await new Promise((res, rej) => {
      let buf = '';
      proc.stderr.on('data', (d) => {
        buf += d;
        const m = buf.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//);
        if (m) res(Number(m[1]));
      });
      proc.on('exit', () => rej(new Error('Chrome exited before DevTools was ready')));
    });
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(origin)}`, { method: 'PUT' })).json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let seq = 0;
    const send = (method, params) => new Promise((r) => {
      const id = ++seq;
      const onMessage = (ev) => { const m = JSON.parse(ev.data); if (m.id === id) { ws.removeEventListener('message', onMessage); r(m); } };
      ws.addEventListener('message', onMessage);
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expr) => {
      const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (res.error) throw new Error(res.error.message);
      if (res.result?.exceptionDetails) throw new Error(res.result.exceptionDetails.exception?.description || res.result.exceptionDetails.text);
      return res.result?.result?.value;
    };
    const deadline = Date.now() + 20000;
    while (await evaluate(`location.origin === ${JSON.stringify(origin)} && document.readyState === 'complete' && Boolean(window.__NG_READY__)`).catch(() => false) !== true) {
      if (Date.now() > deadline) throw new Error(`Angular preview did not become ready within 20s: ${JSON.stringify(await evaluate('({ href: location.href, readyState: document.readyState, error: window.__NG_ERROR__ })').catch((e) => String(e)))}`);
      await new Promise((r) => setTimeout(r, 100));
    }
    const value = await evaluate(expression);
    ws.close();
    await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
    return value;
  } finally {
    const exited = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await Promise.race([exited, new Promise((r) => setTimeout(r, 3000))]);
    server.close();
  }
}

async function removeDir(dir) {
  let lastErr;
  for (let i = 0; i < 10; i++) {
    try {
      await fsp.rm(dir, { recursive: true, force: true });
      return;
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  throw lastErr;
}

export async function runAngularConsumer({ components, consumerName, consumerSource, expression, tag }) {
  // Inside tools/toolchain so ngc and esbuild resolve @angular/* from the generated sources.
  const cacheBase = path.join(TOOLCHAIN_ROOT, 'node_modules/.cache/kd-ng-browser');
  fs.mkdirSync(cacheBase, { recursive: true });
  const tmpDir = fs.mkdtempSync(path.join(cacheBase, `ng-${tag}-`));
  const chromeProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'kd-ng-chrome-'));
  try {
    const sources = new Map();
    for (const name of components) {
      const src = await fsp.readFile(path.join(repoRoot, `src/components/${name}.lite.tsx`), 'utf-8');
      const compiled = await compileMitosis({ componentName: name, source: src, targets: ['angular'], normalize: true });
      assert.equal(compiled.success, true, JSON.stringify(compiled.errors));
      for (const art of compiled.artifacts) sources.set(art.fileName.replace(/\.ts$/, ''), art.code);
    }
    sources.set(consumerName, consumerSource);
    const workDir = path.join(tmpDir, 'work');
    const outDir = path.join(tmpDir, 'out');
    const built = await buildAngularPreview(sources, { workDir, outDir, utilsSource: getUtilsSource() });
    assert.deepEqual(built.errors, {}, `Angular compilation failed: ${JSON.stringify(built.errors)}`);
    await fsp.copyFile(path.join(workDir, 'dist/utils.js'), path.join(outDir, 'utils.js'));
    const entryPath = path.join(outDir, 'entry.js');
    await fsp.writeFile(entryPath, entrySource(consumerName), 'utf-8');
    const bundleJs = await bundleAngularEntry(entryPath);
    const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><script type="module">${bundleJs}</script></body></html>`;
    return await evaluateInChrome(html, chromeProfile, expression);
  } finally {
    await removeDir(tmpDir);
    await removeDir(chromeProfile);
  }
}

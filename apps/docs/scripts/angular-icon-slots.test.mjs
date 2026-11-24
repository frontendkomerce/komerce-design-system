import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { transformAsync } from '@babel/core';
import angularLinker from '@angular/compiler-cli/linker/babel';
import { buildAngularPreview } from './framework-builds.mjs';
import { compileMitosis, getUtilsSource } from '@komerce-design/mitosis-compiler';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(__dirname, '../../..');
const CHROME_BIN = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PIXEL_GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const CONSUMER_SOURCE = `import { Component, NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ButtonModule } from "./Button";
import { InputTextModule } from "./InputText";

@Component({
  standalone: false,
  selector: "kd-prop-icon",
  template: \`<svg data-testid="prop-icon" width="16" height="16" viewBox="0 0 24 24"><rect width="16" height="16"></rect></svg>\`,
})
export class PropIconComp {}

@Component({
  standalone: false,
  preserveWhitespaces: true,
  selector: "kd-icon-slot-consumer",
  template: \`
    <div id="btn-projected"><kd-button [showLeftIcon]="true"><svg leftIcon data-projected="btn" width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg>Save</kd-button></div>
    <div id="input-projected"><kd-input-text [showLeftIcon]="true" placeholder="Search"><svg leftIcon data-projected="input" width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg></kd-input-text></div>
    <div id="btn-img"><kd-button [showLeftIcon]="true"><img leftIcon data-projected="btn-img" src="${PIXEL_GIF}" width="16" height="16" alt="" />Img</kd-button></div>
    <div id="input-img"><kd-input-text [showLeftIcon]="true"><img leftIcon data-projected="input-img" src="${PIXEL_GIF}" width="16" height="16" alt="" /></kd-input-text></div>
    <div id="btn-i"><kd-button [showLeftIcon]="true"><i leftIcon data-projected="btn-i" class="icon-x" style="display:inline-block;width:16px;height:16px"></i>FontIcon</kd-button></div>
    <div id="input-i"><kd-input-text [showLeftIcon]="true"><i leftIcon data-projected="input-i" class="icon-x" style="display:inline-block;width:16px;height:16px"></i></kd-input-text></div>
    <div id="btn-fallback"><kd-button [showLeftIcon]="true">Fallback</kd-button></div>
    <div id="input-fallback"><kd-input-text [showLeftIcon]="true"></kd-input-text></div>
    <div id="btn-whitespace"><kd-button [showLeftIcon]="true"><span slot="leftIcon">   </span>Whitespace</kd-button></div>
    <div id="input-whitespace"><kd-input-text [showLeftIcon]="true"><span slot="leftIcon">   </span></kd-input-text></div>
    <div id="btn-prop-wins"><kd-button [showLeftIcon]="true" [leftIcon]="propIcon"><svg leftIcon data-projected="overridden" width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle></svg>PropWins</kd-button></div>
  \`,
})
export default class IconSlotConsumer {
  propIcon = PropIconComp;
}

@NgModule({
  declarations: [IconSlotConsumer, PropIconComp],
  imports: [CommonModule, ButtonModule, InputTextModule],
  exports: [IconSlotConsumer],
})
export class IconSlotConsumerModule {}
`;

const ENTRY_SOURCE = `import { createApplication } from "@angular/platform-browser";
import { createComponent, provideZonelessChangeDetection } from "@angular/core";
import IconSlotConsumer from "./IconSlotConsumer.js";

(async () => {
  const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
  const host = document.createElement("div");
  document.body.appendChild(host);
  const ref = createComponent(IconSlotConsumer, { environmentInjector: app.injector, hostElement: host });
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
    absWorkingDir: docsRoot,
    nodePaths: [path.join(docsRoot, 'node_modules'), path.join(repoRoot, 'node_modules')],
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
  const proc = spawn(
    CHROME_BIN,
    ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${chromeProfile}`, '--no-first-run', 'about:blank'],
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

describe('Angular named icon slots in headless Chrome (R55)', () => {
  it('R55: renders projected <svg leftIcon>, <img leftIcon>, and <i leftIcon> in Angular Button and InputText without duplicate fallback icons and preserves fallback on absent or whitespace-only projection', async () => {
    const cacheBase = path.join(docsRoot, '.vitepress/cache');
    fs.mkdirSync(cacheBase, { recursive: true });
    const tmpDir = fs.mkdtempSync(path.join(cacheBase, 'ng-r55-'));
    const chromeProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'kd-ng-chrome-'));

    try {
      const sources = new Map();
      for (const name of ['Button', 'InputText']) {
        const src = await fsp.readFile(path.join(repoRoot, `src/components/${name}.lite.tsx`), 'utf-8');
        const compiled = await compileMitosis({ componentName: name, source: src, targets: ['angular'], normalize: true });
        assert.equal(compiled.success, true, JSON.stringify(compiled.errors));
        for (const art of compiled.artifacts) sources.set(art.fileName.replace(/\.ts$/, ''), art.code);
      }
      sources.set('IconSlotConsumer', CONSUMER_SOURCE);

      const workDir = path.join(tmpDir, 'work');
      const outDir = path.join(tmpDir, 'out');
      const utilsSource = getUtilsSource();
      const built = await buildAngularPreview(sources, { workDir, outDir, utilsSource });
      assert.deepEqual(built.errors, {}, `Angular compilation failed: ${JSON.stringify(built.errors)}`);

      await fsp.copyFile(path.join(workDir, 'dist/utils.js'), path.join(outDir, 'utils.js'));
      const entryPath = path.join(outDir, 'entry.js');
      await fsp.writeFile(entryPath, ENTRY_SOURCE, 'utf-8');
      const bundleJs = await bundleAngularEntry(entryPath);
      const html = `<!doctype html><html><head><meta charset="utf-8"></head><body><script type="module">${bundleJs}</script></body></html>`;

      const check = await evaluateInChrome(html, chromeProfile, `(async () => {
        const inspect = (id, sel) => {
          const root = document.getElementById(id);
          const icons = [...root.querySelectorAll('svg, img, i')];
          const projected = sel ? root.querySelector(sel) : null;
          const rect = projected ? projected.getBoundingClientRect() : null;
          return {
            iconCount: icons.length,
            projectedPresent: Boolean(projected),
            projectedVisible: Boolean(rect && rect.width > 0 && rect.height > 0),
          };
        };
        return {
          btnProjected: inspect('btn-projected', '[data-projected="btn"]'),
          inputProjected: inspect('input-projected', '[data-projected="input"]'),
          btnImg: inspect('btn-img', '[data-projected="btn-img"]'),
          inputImg: inspect('input-img', '[data-projected="input-img"]'),
          btnI: inspect('btn-i', '[data-projected="btn-i"]'),
          inputI: inspect('input-i', '[data-projected="input-i"]'),
          btnFallback: inspect('btn-fallback', null),
          inputFallback: inspect('input-fallback', null),
          btnWhitespace: inspect('btn-whitespace', null),
          inputWhitespace: inspect('input-whitespace', null),
          btnPropWins: inspect('btn-prop-wins', '[data-testid="prop-icon"]'),
        };
      })()`);

      assert.deepEqual(check.btnProjected, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with projected <svg leftIcon> must render only the projected icon');
      assert.deepEqual(check.inputProjected, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'InputText with projected <svg leftIcon> must render only the projected icon');
      assert.deepEqual(check.btnImg, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with projected <img leftIcon> must render only the projected icon');
      assert.deepEqual(check.inputImg, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'InputText with projected <img leftIcon> must render only the projected icon');
      assert.deepEqual(check.btnI, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with projected <i leftIcon> must render only the projected icon');
      assert.deepEqual(check.inputI, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'InputText with projected <i leftIcon> must render only the projected icon');
      assert.equal(check.btnFallback.iconCount, 1, 'Button without projected icon must render fallback icon');
      assert.equal(check.inputFallback.iconCount, 1, 'InputText without projected icon must render fallback icon');
      assert.equal(check.btnWhitespace.iconCount, 1, 'Button with whitespace-only projection must keep fallback icon');
      assert.equal(check.inputWhitespace.iconCount, 1, 'InputText with whitespace-only projection must keep fallback icon');
      assert.deepEqual(check.btnPropWins, { iconCount: 1, projectedPresent: true, projectedVisible: true }, 'Button with leftIcon prop and projected icon must let prop win');
    } finally {
      await removeDir(tmpDir);
      await removeDir(chromeProfile);
    }
  });
});

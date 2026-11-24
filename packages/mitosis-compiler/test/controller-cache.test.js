'use strict';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import {
  bindControllerProps,
  checkboxController,
  compileMitosis,
  datePickerController,
  inputDropdownController,
  inputTextController,
  utilsModule,
} from '../dist/index.js';

const require_ = createRequire(import.meta.url);
const React = require_('react');
const ReactJsxRuntime = require_('react/jsx-runtime');
const { renderToStaticMarkup } = require_('react-dom/server');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../../..');
const readComp = (name) => readFileSync(resolve(ROOT, `src/components/${name}.lite.tsx`), 'utf8');

function host(spec) {
  let state = {};
  const set = (fn) => { state = fn(state); };
  return { bind: (raw) => bindControllerProps(raw, state, set, spec), get state() { return state; } };
}

function createReactDevHarness(reactTsxCode) {
  const hooks = [];
  let cursor = 0;
  let lastBound = null;
  const ReactDev = new Proxy(React, {
    get(target, prop, receiver) {
      if (prop === 'useState') {
        return (init) => {
          const idx = cursor++;
          if (!(idx in hooks)) hooks[idx] = typeof init === 'function' ? init() : init;
          const set = (u) => { hooks[idx] = typeof u === 'function' ? u(hooks[idx]) : u; };
          return [hooks[idx], set];
        };
      }
      if (prop === 'useId') return () => ':r0:';
      return Reflect.get(target, prop, receiver);
    },
  });
  const utilsProxy = new Proxy(utilsModule, {
    get(target, prop, receiver) {
      if (prop === 'bindControllerProps') {
        return (...args) => {
          lastBound = target.bindControllerProps(...args);
          return lastBound;
        };
      }
      return Reflect.get(target, prop, receiver);
    },
  });
  const stripped = reactTsxCode.replace(/['"]use client['"];?/g, '');
  const transpiled = ts.transpileModule(stripped, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', transpiled)(
    (id) => {
      if (id === 'react') return ReactDev;
      if (id === 'react-dom') return { renderToStaticMarkup };
      if (id === 'react/jsx-runtime' || id === 'react/jsx-dev-runtime') return ReactJsxRuntime;
      if (id.includes('utils')) return utilsProxy;
      throw new Error(`Unexpected require: ${id}`);
    },
    mod,
    mod.exports
  );
  const Comp = mod.exports.default || mod.exports;
  return {
    render(props) {
      cursor = 0;
      const el = React.createElement(Comp, props);
      assert.equal(Object.isFrozen(el.props), true, 'React dev mode freezes element.props');
      const html = renderToStaticMarkup(el);
      return { html, bound: lastBound, frozenProps: el.props };
    },
  };
}

describe('bindControllerProps render cache', () => {
  it('a re-render with unchanged inputs keeps controller handlers (uncontrolled state still updates)', () => {
    const calls = [];
    const h = host(inputDropdownController);
    const raw = () => ({ onValueChange: (v) => calls.push(v), onBlur: () => calls.push('blur') });
    h.bind(raw());
    const second = h.bind(raw());
    second.onValueChange('x');
    assert.equal(h.state.value, 'x', 'controller stored the uncontrolled value');
    assert.equal(h.bind(raw()).value, 'x');
    second.onBlur();
    assert.deepEqual(calls, ['x', 'blur'], 'consumer callbacks still fire once each');
  });

  it('handler references stay stable across renders and always call the latest consumer callback', () => {
    const seen = [];
    const h = host(checkboxController);
    const first = h.bind({ onCheckedChange: () => seen.push('old') });
    const second = h.bind({ onCheckedChange: () => seen.push('new') });
    assert.equal(first.onCheckedChange, second.onCheckedChange);
    second.onCheckedChange(true);
    assert.deepEqual(seen, ['new']);
    assert.equal(h.state.checked, true);
  });

  it('never mutates Object.freeze consumer props across fast-path callback refresh and value-change re-renders', () => {
    const events = [];
    const h = host(datePickerController);
    const fn1 = (v) => events.push(['fn1', v]);
    const fn2 = (v) => events.push(['fn2', v]);
    const fn3 = (v) => events.push(['fn3', v]);
    const blur1 = () => events.push(['blur1']);
    const blur2 = () => events.push(['blur2']);
    const blur3 = () => events.push(['blur3']);

    const frozen1 = Object.freeze({ id: 'dp-1', value: '2026-11-24', onValueChange: fn1, onBlur: blur1 });
    const frozen2 = Object.freeze({ id: 'dp-1', value: '2026-11-24', onValueChange: fn2, onBlur: blur2 });
    const frozen3 = Object.freeze({ id: 'dp-1', value: '2026-11-25', onValueChange: fn3, onBlur: blur3 });

    const r1 = h.bind(frozen1);
    const r2 = h.bind(frozen2);
    assert.equal(r1.onValueChange, r2.onValueChange, 'controller handler identity stays stable on fast path');
    assert.equal(r1.onBlur, r2.onBlur, 'passthrough callback wrapper identity stays stable on fast path');

    r2.onValueChange('2026-11-24');
    r2.onBlur();
    assert.deepEqual(events, [['fn2', '2026-11-24'], ['blur2']], 'fast path invokes the new callbacks');

    const r3 = h.bind(frozen3);
    assert.equal(r3.value, '2026-11-25');
    assert.equal(r2.onValueChange, r3.onValueChange, 'controller handler identity stays stable on slow path');
    r3.onValueChange('2026-11-26');
    r3.onBlur();
    assert.deepEqual(events, [['fn2', '2026-11-24'], ['blur2'], ['fn3', '2026-11-26'], ['blur3']]);

    assert.equal(frozen1.onValueChange, fn1);
    assert.equal(frozen1.onBlur, blur1);
    assert.equal(frozen2.onValueChange, fn2);
    assert.equal(frozen2.onBlur, blur2);
    assert.equal(frozen3.onValueChange, fn3);
    assert.equal(frozen3.onBlur, blur3);
  });

  it('React dev-mode render and re-render with frozen props and new inline onValueChange does not throw', async () => {
    for (const [name, baseProps] of [
      ['InputText', { id: 'it-dev', value: 'komerce' }],
      ['InputDropdown', { id: 'id-dev', value: 'a', options: [{ label: 'Alpha', value: 'a' }] }],
      ['DatePicker', { id: 'dp-dev', value: '2026-11-24', today: '2026-11-24' }],
    ]) {
      const res = await compileMitosis({
        componentName: name,
        source: readComp(name),
        targets: ['react'],
        checks: { lint: false, types: false, targets: false },
        normalize: true,
      });
      assert.equal(res.success, true, `${name} compile failed`);
      const harness = createReactDevHarness(res.artifacts[0].code);
      const calls = [];
      const firstCb = (v) => calls.push(['first', v]);
      const secondCb = (v) => calls.push(['second', v]);

      const first = harness.render({ ...baseProps, onValueChange: firstCb });
      const second = harness.render({ ...baseProps, onValueChange: secondCb });

      assert.ok(first.html.length > 0 && second.html.length > 0);
      assert.equal(first.frozenProps.onValueChange, firstCb, `${name} first render frozen props unchanged`);
      assert.equal(second.frozenProps.onValueChange, secondCb, `${name} second render frozen props unchanged`);
      second.bound.onValueChange('updated');
      assert.deepEqual(calls, [['second', 'updated']], `${name} invokes the latest inline onValueChange after fast-path re-render`);
    }
  });
});

'use strict';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import * as compilerDist from '../dist/index.js';

const { bindControllerProps, compileMitosis, composeControllers, disposeController } = compilerDist;

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../../..');
const readComp = (name) => readFileSync(resolve(ROOT, `src/components/${name}.lite.tsx`), 'utf8');

function fakeEl(tag = 'div') {
  return { nodeType: 1, tagName: tag.toUpperCase() };
}

function createHost(spec) {
  let state = {};
  const setState = (updater) => { state = updater(state); };
  return {
    get state() { return state; },
    bind(raw) { return bindControllerProps(raw, state, setState, spec); },
    sync(el, raw, resolved) {
      return compilerDist.syncControllerEffects(el, raw, resolved, state, setState, spec);
    },
    dispose() { disposeController(state, spec); },
  };
}

describe('React unmount stateRef regression (EC-4)', () => {
  it('passes latest controller state to disposeController on unmount after state updates', async () => {
    const res = await compileMitosis({
      componentName: 'Checkbox',
      source: readComp('Checkbox'),
      targets: ['react'],
      checks: { lint: false, render: false, types: false },
    });
    assert.equal(res.errors.length, 0, JSON.stringify(res.errors));
    const reactCode = res.artifacts[0].code;

    const transpiled = ts.transpileModule(reactCode, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.React,
      },
    }).outputText;

    const hooks = [];
    const cleanups = [];
    let cursor = 0;
    const disposedStates = [];
    let latestBoundProps = null;

    const ReactStub = {
      createElement: () => null,
      Fragment: Symbol('Fragment'),
      isValidElement: () => false,
      forwardRef: (fn) => fn,
      useId: () => 'kd-r1',
      useRef: (init) => {
        const idx = cursor++;
        if (!(idx in hooks)) hooks[idx] = { current: init };
        return hooks[idx];
      },
      useState: (init) => {
        const idx = cursor++;
        if (!(idx in hooks)) hooks[idx] = typeof init === 'function' ? init() : init;
        const set = (u) => { hooks[idx] = typeof u === 'function' ? u(hooks[idx]) : u; };
        return [hooks[idx], set];
      },
      useEffect: (fn, deps) => {
        const idx = cursor++;
        const prev = hooks[idx];
        const changed = !prev || !deps || deps.some((d, i) => !Object.is(d, prev.deps[i]));
        if (changed) {
          prev?.cleanup?.();
          const cleanup = fn();
          hooks[idx] = { deps, cleanup };
          if (typeof cleanup === 'function') cleanups[idx] = cleanup;
        }
      },
    };

    const utilsStub = {
      ...compilerDist.utilsModule,
      bindControllerProps: (...args) => {
        const bound = bindControllerProps(...args);
        latestBoundProps = bound;
        return bound;
      },
      disposeController: (state, spec) => {
        disposedStates.push(state);
        return disposeController(state, spec);
      },
    };

    const mod = { exports: {} };
    const fn = new Function('require', 'exports', 'module', transpiled);
    fn((id) => {
      if (id === 'react') return ReactStub;
      if (id === './utils') return utilsStub;
      return {};
    }, mod.exports, mod);

    const Checkbox = mod.exports.default;

    // Render 1 (initial state = {})
    cursor = 0;
    Checkbox({ defaultChecked: false });

    // Trigger state update (replaces __ctrlState object with { checked: true })
    latestBoundProps.onCheckedChange(true);

    // Render 2 (now __ctrlState has checked: true)
    cursor = 0;
    Checkbox({ defaultChecked: false });

    // Unmount: run all registered cleanups
    for (const c of cleanups) {
      if (typeof c === 'function') c();
    }

    assert.equal(disposedStates.length, 1, 'disposeController must be called on unmount');
    assert.equal(disposedStates[0].checked, true, 'disposeController must receive latest state, not stale initial {}');
  });
});

describe('ControllerSpec.effects kernel (S1)', () => {
  it('syncs effects by key/deps, cleans up on deactivate/shrink/dispose, and merges in composeControllers', () => {
    assert.equal(typeof compilerDist.syncControllerEffects, 'function', 'syncControllerEffects must be exported');

    const log = [];
    const specA = {
      keys: ['open'],
      handlers: ({ update }) => ({ onOpenChange: (v) => update({ open: v }) }),
      effects: ({ resolved }) => [
        {
          key: 'outside',
          active: Boolean(resolved.open),
          deps: [Boolean(resolved.open), resolved.mode],
          run: (el) => {
            log.push(`run:outside:${el.tagName}:${resolved.mode}`);
            return () => log.push(`clean:outside:${resolved.mode}`);
          },
        },
        ...(resolved.extra
          ? [{
              key: 'extra',
              active: true,
              deps: [],
              run: () => {
                log.push('run:extra');
                return () => log.push('clean:extra');
              },
            }]
          : []),
      ],
    };
    const specB = {
      keys: ['disabled'],
      handlers: () => ({}),
      effects: ({ resolved }) => [
        {
          key: 'timer',
          active: !resolved.disabled,
          needsEl: false,
          deps: [Boolean(resolved.disabled)],
          run: () => {
            log.push('run:timer');
            return () => log.push('clean:timer');
          },
        },
      ],
    };

    const composed = composeControllers(specA, specB);
    const h = createHost(composed);
    const el = fakeEl('div');

    // Render with open=false, el=null: only needsEl:false timer runs
    let raw = { open: false, mode: 'single', extra: true, disabled: false };
    let resolved = h.bind(raw);
    h.sync(null, raw, resolved);
    assert.deepEqual(log, ['run:timer']);

    // Provide el & open=true: outside + extra run; timer deps unchanged so no re-run
    raw = { open: true, mode: 'single', extra: true, disabled: false };
    resolved = h.bind(raw);
    h.sync(el, raw, resolved);
    assert.deepEqual(log, ['run:timer', 'run:outside:DIV:single', 'run:extra']);

    // Same deps again: no-op
    h.sync(el, raw, resolved);
    assert.deepEqual(log, ['run:timer', 'run:outside:DIV:single', 'run:extra']);

    // Shrink list (extra removed) + change mode dep: extra cleaned, outside re-run
    raw = { open: true, mode: 'range', extra: false, disabled: false };
    resolved = h.bind(raw);
    h.sync(el, raw, resolved);
    assert.deepEqual(log, [
      'run:timer',
      'run:outside:DIV:single',
      'run:extra',
      'clean:extra',
      'clean:outside:single',
      'run:outside:DIV:range',
    ]);

    // Verify no enumerable effect metadata leaked into state (fast-path cache safety EC-11)
    assert.equal(Object.keys(h.state).some((k) => k.includes('effect')), false);
    const sameRef = h.bind(raw);
    assert.equal(sameRef, resolved, 'bindControllerProps fast-path cache must remain intact after syncControllerEffects');

    // Dispose twice (idempotent, LIFO teardown order)
    h.dispose();
    h.dispose();
    assert.deepEqual(log, [
      'run:timer',
      'run:outside:DIV:single',
      'run:extra',
      'clean:extra',
      'clean:outside:single',
      'run:outside:DIV:range',
      'clean:outside:range',
      'clean:timer',
    ]);

    // StrictMode remount: re-sync after dispose re-initializes cleanly
    h.sync(el, raw, resolved);
    assert.equal(log.at(-1), 'run:timer');
    h.dispose();
  });

  it('isolates cleanup exceptions so remaining effects still dispose (EC-6)', () => {
    const cleaned = [];
    const spec = {
      keys: [],
      handlers: () => ({}),
      effects: () => [
        {
          key: 'bad',
          active: true,
          needsEl: false,
          deps: [],
          run: () => () => { cleaned.push('bad'); throw new Error('boom'); },
        },
        {
          key: 'good',
          active: true,
          needsEl: false,
          deps: [],
          run: () => () => { cleaned.push('good'); },
        },
      ],
    };

    const h = createHost(spec);
    const resolved = h.bind({});
    h.sync(null, {}, resolved);
    assert.doesNotThrow(() => h.dispose());
    assert.deepEqual(cleaned, ['good', 'bad']);
  });
});

describe('5-target generic effect lifecycle wiring (S2)', () => {
  it('wires DOM root ref and syncControllerEffects across React, Vue 3, Vue 2, Svelte, and Angular', async () => {
    const res = await compileMitosis({
      componentName: 'Checkbox',
      source: readComp('Checkbox'),
      targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'],
      normalize: true,
      checks: { lint: false, render: false, types: false },
    });
    assert.equal(res.errors.length, 0, JSON.stringify(res.errors));

    const byName = (name) => res.artifacts.find((a) => a.fileName === name)?.code || '';

    const react = byName('Checkbox.tsx');
    assert.match(react, /__kdElRef/);
    assert.match(react, /syncControllerEffects\(__kdElRef\.current/);
    assert.match(react, /disposeController\(__ctrlStateRef\.current/);

    const vue3Host = byName('Checkbox.vue');
    assert.match(vue3Host, /onMounted\(syncEffects\)/);
    assert.match(vue3Host, /onUpdated\(syncEffects\)/);
    assert.match(vue3Host, /syncControllerEffects\(/);

    const vue2Host = res.artifacts.find((a) => a.target === 'vue2' && a.fileName === 'Checkbox.vue')?.code || '';
    assert.match(vue2Host, /mounted\(this: any\)/);
    assert.match(vue2Host, /updated\(this: any\)/);
    assert.match(vue2Host, /syncControllerEffects\(this\.\$el/);

    const svelteView = byName('CheckboxView.svelte');
    const svelteHost = byName('Checkbox.svelte');
    assert.match(svelteView, /use:__kdElAction/);
    assert.doesNotMatch(svelteHost, /<View[^>]*use:/, 'Svelte must never attach use: on <View> component tag');
    assert.match(svelteHost, /__onKdEl=\{handleKdEl\}/);
    assert.match(svelteHost, /syncControllerEffects\(rootEl/);

    const ngHost = byName('Checkbox.ts');
    assert.match(ngHost, /implements DoCheck, AfterViewChecked, OnDestroy/);
    assert.match(ngHost, /private elRef: ElementRef/);
    assert.match(ngHost, /ngAfterViewChecked\(\): void/);
    assert.match(ngHost, /syncControllerEffects\(this\.elRef\?\.nativeElement/);
  });
});

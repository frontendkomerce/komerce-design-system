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

describe('Wave 2 boundary hygiene contracts (S3)', () => {
  it('handleGridKeyDown uses data-mode="range" (not CSS class sniffing) to keep focus inside range dialog', () => {
    const { handleGridKeyDown } = compilerDist;
    let triggerFocused = 0;
    let dayFocused = 0;
    const dayEl = { focus: () => { dayFocused += 1; } };
    const triggerEl = { focus: () => { triggerFocused += 1; } };
    const makeGrid = (mode) => {
      const dialog = {
        getAttribute: (a) => (a === 'data-mode' ? mode : null),
        parentElement: { querySelector: (sel) => (sel === '[data-floating-anchor]' ? triggerEl : null) },
      };
      return {
        closest: (sel) => (sel === '[role="dialog"]' ? dialog : null),
        querySelector: (sel) => (sel === '[data-day="15"]' ? dayEl : null),
      };
    };

    handleGridKeyDown(
      { key: 'Enter', preventDefault() {}, currentTarget: makeGrid('range'), target: {} },
      { year: 2026, month: 6, day: 15 },
      undefined,
      () => {}
    );
    assert.equal(triggerFocused, 0, 'range mode must not bounce focus back to trigger');
    assert.equal(dayFocused, 1, 'range mode keeps focus on day cell');

    handleGridKeyDown(
      { key: 'Enter', preventDefault() {}, currentTarget: makeGrid('single'), target: {} },
      { year: 2026, month: 6, day: 15 },
      undefined,
      () => {}
    );
    assert.equal(triggerFocused, 1, 'single mode returns focus to trigger');
  });

  it('datePickerController grid-focus effect focuses the active panel cell post-commit', () => {
    const { datePickerController } = compilerDist;
    const h = createHost(datePickerController);
    let p0Focused = 0;
    let p1Focused = 0;
    const panel0 = { querySelector: (sel) => (sel === '[data-day="12"]' ? { focus: () => { p0Focused += 1; } } : null) };
    const panel1 = { querySelector: (sel) => (sel === '[data-day="5"]' ? { focus: () => { p1Focused += 1; } } : null) };
    const rootEl = {
      nodeType: 1,
      querySelector: () => null,
      querySelectorAll: (sel) => (sel === '[role="grid"]' ? [panel0, panel1] : []),
    };

    const raw = { open: true, mode: 'range', year: 2026, month: 6 };
    let res = h.bind(raw);
    h.sync(rootEl, raw, res);
    assert.equal(p0Focused, 0, 'initial open without keyboard nav does not steal focus');

    res.onFocusedDayChange({ year: 2026, month: 7, day: 5 });
    res = h.bind(raw);
    h.sync(rootEl, raw, res);
    assert.equal(p1Focused, 1, 'keyboard focus in second range panel focuses panel 1 post-commit');
    h.dispose();
  });
});

describe('Wave 3 simple defaults and contracts (S1-S5)', () => {
  it('S3: ChartLine computes geometry once in chartLineController.resolve and guards brush with zoomable', async () => {
    const res = await compileMitosis({
      componentName: 'ChartLine',
      source: readComp('ChartLine'),
      targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'],
      normalize: true,
      checks: { lint: false, render: false, types: false },
    });
    assert.equal(res.errors.length, 0, JSON.stringify(res.errors));
    for (const art of res.artifacts.filter((a) => a.target === 'react' || /View\./.test(a.fileName))) {
      assert.doesNotMatch(art.code, /\bresolveChartYScale\(/, `${art.fileName} must not call resolveChartYScale in render`);
      assert.doesNotMatch(art.code, /\bgetChartLineState\(/, `${art.fileName} must not call getChartLineState in render`);
    }
    const lineSrc = readComp('ChartLine');
    assert.match(lineSrc, /<Show when=\{props\.zoomable\}><div data-chart-brush="true"/);
  });

  it('S4: createFormController, createTableController, and createOverlayController expose cached getSnapshot() and dispose()', () => {
    const { createFormController, createTableController, createOverlayController } = compilerDist;

    const form = createFormController({ initialValues: { name: 'a' } });
    const f1 = form.getSnapshot();
    assert.strictEqual(form.getSnapshot(), f1, 'form.getSnapshot must be referentially stable');
    form.setValue('name', 'b');
    const f2 = form.getSnapshot();
    assert.notStrictEqual(f2, f1);
    assert.equal(f2.values.name, 'b');
    form.dispose();

    const table = createTableController({ rows: [{ id: '1', name: 'A' }] });
    const t1 = table.getSnapshot();
    assert.strictEqual(table.getSnapshot(), t1, 'table.getSnapshot must be referentially stable');
    let tableCalls = 0;
    table.subscribe(() => { tableCalls += 1; });
    table.setQuery('A');
    assert.notStrictEqual(table.getSnapshot(), t1);
    assert.equal(tableCalls, 1);
    table.dispose();
    table.setQuery('');
    assert.equal(tableCalls, 1, 'table.dispose must clear listeners');

    const overlay = createOverlayController();
    const o1 = overlay.getSnapshot();
    assert.strictEqual(overlay.getSnapshot(), o1, 'overlay.getSnapshot must be referentially stable');
    overlay.info('Hello');
    const o2 = overlay.getSnapshot();
    assert.notStrictEqual(o2, o1);
    assert.equal(o2.queue.length, 1);
    assert.equal(o2.toast.timestamp, '', 'default toast timestamp is empty string (Q2)');
    overlay.dispose();
  });

  it('S5: formatToasterCount and OverlayControllerOptions.defaultTimestamp support consumer overrides', () => {
    const { formatToasterCount, createOverlayController } = compilerDist;
    assert.equal(formatToasterCount(undefined, 3), '3 notifications');
    assert.equal(formatToasterCount('All items', 3), 'All items');
    assert.equal(formatToasterCount((n) => `${n} pesan`, 4), '4 pesan');

    const custom = createOverlayController({ defaultTimestamp: () => '12:00' });
    custom.info('Ping');
    assert.equal(custom.getSnapshot().toast.timestamp, '12:00');
    assert.equal(custom.getSnapshot().toast.showTimestamp, true);
    custom.dispose();
  });
});

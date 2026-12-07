'use strict';
import { compileFunction } from 'node:vm';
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
    const fn = compileFunction(transpiled, ['require', 'exports', 'module']);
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

    // StrictMode remount: the React adapter re-arms the controller explicitly, then re-syncs
    compilerDist.reviveController(h.state);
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

describe('Controller SSR IDs & post-commit store/toaster subscriptions (S1)', () => {
  it('IM-1 / EC-1 / EC-7: createInstanceId isolates counters per scope and falls back cleanly on null/undefined', () => {
    const { createInstanceId, createIdScope, KD_ID_SCOPE } = compilerDist;
    assert.equal(KD_ID_SCOPE, Symbol.for('kd.idScope'));

    const reqA = createIdScope();
    const reqB = createIdScope();
    assert.equal(createInstanceId('kd-input', reqA), 'kd-input-1');
    assert.equal(createInstanceId('kd-input', reqA), 'kd-input-2');
    assert.equal(createInstanceId('kd-input', reqB), 'kd-input-1');
    assert.equal(createInstanceId('kd-input', reqB), 'kd-input-2');

    const g1 = createInstanceId('kd-global', null);
    const g2 = createInstanceId('kd-global', undefined);
    assert.notEqual(g1, g2);
  });

  it('IM-2 / EC-2..EC-6 / EC-9 / EC-12: __store subscribes post-commit, guards tearing, preserves __cache, and isolates teardown errors', () => {
    const { syncControllerEffects } = compilerDist;
    const makeStore = (initial, throwOnUnsub = false) => {
      let snap = { ...initial };
      const listeners = new Set();
      return {
        listeners,
        set(next) {
          snap = { ...next };
          for (const fn of Array.from(listeners)) fn(snap);
        },
        getSnapshot: () => snap,
        subscribeChanges: (fn) => {
          listeners.add(fn);
          return () => {
            listeners.delete(fn);
            if (throwOnUnsub) throw new Error('unsub boom');
          };
        },
      };
    };

    let domEffectMounts = 0;
    let domEffectCleanups = 0;
    const specWithDomEffect = {
      keys: ['open'],
      handlers: () => ({}),
      effects: ({ resolved }) => [
        {
          key: 'dom-lock',
          active: Boolean(resolved.open),
          deps: [Boolean(resolved.open)],
          run: () => {
            domEffectMounts += 1;
            return () => { domEffectCleanups += 1; };
          },
        },
      ],
    };

    // EC-2: aborted render (bindControllerProps without syncControllerEffects) registers 0 listeners
    const storeA = makeStore({ open: true, title: 'A1' });
    let state = {};
    let ticks = 0;
    const setState = (u) => { ticks += 1; state = u(state); };
    const raw1 = { __store: storeA };
    const res1 = bindControllerProps(raw1, state, setState, specWithDomEffect);
    assert.equal(storeA.listeners.size, 0, 'bindControllerProps must not subscribe during render');
    assert.equal(res1.title, 'A1');

    // EC-3: store mutates between render and commit -> tearing guard triggers 1 tick after subscribe
    storeA.set({ open: true, title: 'A2' });
    const el = fakeEl('div');
    syncControllerEffects(el, raw1, res1, state, setState, specWithDomEffect);
    assert.equal(storeA.listeners.size, 1);
    assert.equal(ticks, 1, 'tearing guard must schedule sync when snapshot changed before commit');
    assert.equal(domEffectMounts, 1);

    // EC-6: subsequent store tick preserves __cache so active DOM effect is not leaked or duplicated
    const res2 = bindControllerProps(raw1, state, setState, specWithDomEffect);
    assert.equal(res2.title, 'A2');
    syncControllerEffects(el, raw1, res2, state, setState, specWithDomEffect);
    assert.equal(domEffectMounts, 1, 'DOM effect must not re-mount when deps unchanged');
    assert.equal(domEffectCleanups, 0);

    storeA.set({ open: true, title: 'A3' });
    assert.equal(ticks, 2);
    const res3 = bindControllerProps(raw1, state, setState, specWithDomEffect);
    syncControllerEffects(el, raw1, res3, state, setState, specWithDomEffect);
    assert.equal(domEffectMounts, 1, 'store tick must preserve __cache and existing DOM effects');
    assert.equal(domEffectCleanups, 0);

    // EC-4: StrictMode double-mount (dispose -> revive -> sync) re-subscribes cleanly
    disposeController(state, specWithDomEffect);
    assert.equal(storeA.listeners.size, 0);
    assert.equal(domEffectCleanups, 1);
    compilerDist.reviveController(state);
    syncControllerEffects(el, raw1, res3, state, setState, specWithDomEffect);
    assert.equal(storeA.listeners.size, 1);
    assert.equal(domEffectMounts, 2);

    // EC-5: switching __store instance unsubscribes old store and subscribes new store
    const storeB = makeStore({ open: true, title: 'B1' }, true);
    const rawB = { __store: storeB };
    const resB = bindControllerProps(rawB, state, setState, specWithDomEffect);
    syncControllerEffects(el, rawB, resB, state, setState, specWithDomEffect);
    assert.equal(storeA.listeners.size, 0);
    assert.equal(storeB.listeners.size, 1);

    // EC-9: throwing store unsub is isolated so remaining DOM effect still cleans up
    disposeController(state, specWithDomEffect);
    assert.equal(storeB.listeners.size, 0);
    assert.equal(domEffectCleanups, 2);

    // EC-12: third-party store without subscribeChanges works without throw on a spec with no effects
    const plainSpec = { keys: ['value'], handlers: () => ({}) };
    const readOnlyStore = { getSnapshot: () => ({ value: 'ro' }) };
    let roState = {};
    const roSet = (u) => { roState = u(roState); };
    const roRaw = { __store: readOnlyStore };
    const roRes = bindControllerProps(roRaw, roState, roSet, plainSpec);
    assert.equal(roRes.value, 'ro');
    syncControllerEffects(null, roRaw, roRes, roState, roSet, plainSpec);
    disposeController(roState, plainSpec);
  });

  it('IM-7 / EC-11: toasterController subscribes to ToastHostController only after syncControllerEffects', () => {
    const { createOverlayController, toasterController, syncControllerEffects } = compilerDist;
    const overlay = createOverlayController({ defaultDuration: 0 });
    let state = {};
    let ticks = 0;
    const setState = (u) => { ticks += 1; state = u(state); };
    const raw = { controller: overlay };

    // Aborted render: bindControllerProps alone must not trigger state ticks on overlay notifications
    const res1 = bindControllerProps(raw, state, setState, toasterController);
    overlay.info('Before commit');
    assert.equal(ticks, 0, 'toasterController must not subscribe during render');

    // Post-commit sync catches missed notification via tearing guard and subscribes
    syncControllerEffects(null, raw, res1, state, setState, toasterController);
    assert.equal(ticks, 1, 'tearing guard must catch toast added between render and commit');

    overlay.info('After commit');
    assert.equal(ticks, 2);

    disposeController(state, toasterController);
    overlay.info('After dispose');
    assert.equal(ticks, 2, 'disposed toasterController must not receive host updates');
    overlay.dispose();
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bindControllerProps, syncControllerEffects, disposeController, compileMitosis } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const SPEC = { keys: [], handlers: () => ({}) };

function storeWith({ memoized }) {
  const snap = { v: 1 };
  return {
    subs: 0,
    getSnapshot: () => (memoized ? snap : { v: 1 }),
    subscribeChanges(listener) {
      this.subs += 1;
      return () => { this.subs -= 1; };
    },
  };
}

// Minimal host: setState applies the update and re-renders synchronously (worst case for re-entry).
function host(spec, raw) {
  const state = {};
  let resolved = {};
  const rerender = () => {
    resolved = bindControllerProps(raw, state, setState, spec);
    syncControllerEffects(null, raw, resolved, state, setState, spec);
  };
  const setState = (updater) => {
    const next = updater(state);
    for (const k of Object.keys(next)) state[k] = next[k];
    rerender();
  };
  return { state, rerender, raw, spec };
}

describe('I1: a disposed controller stays disposed', () => {
  it('sync after dispose does not re-subscribe to the store', () => {
    const store = storeWith({ memoized: true });
    const h = host(SPEC, { __store: store });
    h.rerender();
    assert.equal(store.subs, 1);
    disposeController(h.state, SPEC);
    assert.equal(store.subs, 0);
    syncControllerEffects(null, h.raw, {}, h.state, () => {}, SPEC);
    assert.equal(store.subs, 0, 'late sync must not leave a live subscription');
  });
});

describe('I3: re-entry with a non-memoized snapshot terminates', () => {
  it('synchronous setState during effect run does not recurse or duplicate the subscription', () => {
    const store = storeWith({ memoized: false });
    const h = host(SPEC, { __store: store });
    assert.doesNotThrow(() => h.rerender());
    assert.equal(store.subs, 1);
  });

  it('a snapshot change between bind and the first sync is still delivered (I6)', () => {
    const store = storeWith({ memoized: true });
    let snap = { v: 1 };
    store.getSnapshot = () => snap;
    const state = {};
    const raw = { __store: store };
    let ticks = 0;
    const setState = (updater) => { ticks += 1; const n = updater(state); for (const k of Object.keys(n)) state[k] = n[k]; };
    bindControllerProps(raw, state, setState, SPEC);
    snap = { v: 2 };
    syncControllerEffects(null, raw, {}, state, setState, SPEC);
    assert.ok(ticks >= 1, `expected a store tick, got ${ticks}`);
  });
});

describe('I4: effect keys are unique within one spec', () => {
  it('a duplicate key fails fast instead of silently orphaning a cleanup', () => {
    const spec = {
      keys: [],
      handlers: () => ({}),
      effects: () => [
        { key: 'dup', active: true, needsEl: false, deps: [1], run: () => () => {} },
        { key: 'dup', active: true, needsEl: false, deps: [2], run: () => () => {} },
      ],
    };
    const state = {};
    const setState = () => {};
    assert.throws(() => syncControllerEffects(null, {}, {}, state, setState, spec), /duplicate effect key "dup"/);
  });
});

describe('Angular helper bindings: kdBind input', () => {
  it('the Angular host accepts a kdBind helper object and spreads it into raw props', async () => {
    const source = readFileSync(resolve(__dirname, '../../../src/components/Tooltip.lite.tsx'), 'utf8');
    const res = await compileMitosis({ componentName: 'Tooltip', source, targets: ['angular'], checks: { lint: false, types: false, targets: false } });
    const host = res.artifacts.find((a) => a.target === 'angular' && a.fileName.endsWith('Tooltip.ts'));
    assert.ok(host, 'Angular host emitted');
    assert.match(host.code, /@Input\('kdBind'\) kdBind/);
    assert.match(host.code, /const raw: Record<string, any> = \{ \.\.\.\(this\.kdBind \?\? \{\}\) \};/);
  });
});

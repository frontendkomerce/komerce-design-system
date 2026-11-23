import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { bindControllerProps, inputDropdownController, checkboxController } from '../dist/index.js';

function host(spec) {
  let state = {};
  const set = (fn) => { state = fn(state); };
  return { bind: (raw) => bindControllerProps(raw, state, set, spec), get state() { return state; } };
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
});

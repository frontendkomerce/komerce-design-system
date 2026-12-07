import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { removeChipValue } from '../dist/index.js';

describe('removeChipValue (InputDropdown chip remove)', () => {
  it('calls the consumer callback with the chip value when enabled', () => {
    const calls = [];
    removeChipValue(false, (value) => calls.push(value), 'a');
    assert.deepEqual(calls, ['a']);
  });

  it('does not call the callback when disabled', () => {
    const calls = [];
    removeChipValue(true, (value) => calls.push(value), 'a');
    assert.deepEqual(calls, []);
  });

  it('is a no-op when no callback is provided', () => {
    assert.doesNotThrow(() => removeChipValue(false, undefined, 'a'));
  });
});

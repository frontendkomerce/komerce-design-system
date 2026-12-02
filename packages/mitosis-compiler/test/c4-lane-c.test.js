import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  bindControllerProps,
  compileMitosis,
  countIconSlotsInConditions,
  createFocusTrap,
  datePickerController,
  getDatePickerState,
  handleGroupKeyDown,
  placeInternalJsDoc,
  syncControllerEffects,
  toastController,
} from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const readComp = (name) => readFileSync(resolve(__dirname, `../../../src/components/${name}.lite.tsx`), 'utf8');
const ALL = ['react', 'vue3', 'svelte', 'vue2', 'angular'];

function controller(spec) {
  let state = {};
  const set = (fn) => { state = fn(state); };
  return (raw) => {
    const out = bindControllerProps(raw, state, set, spec);
    syncControllerEffects(null, raw, out, state, set, spec);
    return out;
  };
}

describe('C4 review fixes (lane C)', () => {
  it('SwitchButton and InputOTP take part in native form submission and expose required', async () => {
    const sw = readComp('SwitchButton');
    assert.match(sw, /aria-required=\{props\.required \|\| undefined\}/);
    assert.match(sw, /<Show when=\{props\.name && props\.checked && !props\.disabled\}><input type="hidden" name=\{props\.name\} value=\{props\.value \|\| 'on'\} \/><\/Show>/);
    const otp = readComp('InputOTP');
    assert.match(otp, /aria-required=\{props\.required \|\| undefined\}/);
    assert.match(otp, /<Show when=\{props\.name\}><input type="hidden" name=\{props\.name\} value=\{props\.value \|\| ''\} disabled=\{props\.disabled\} \/><\/Show>/);
    for (const [name, source] of [['SwitchButton', sw], ['InputOTP', otp]]) {
      const res = await compileMitosis({ componentName: name, source, targets: ALL, checks: { lint: true, types: true, targets: true }, normalize: true });
      assert.equal(res.success, true, `${name}: ${JSON.stringify(res.errors)}`);
    }
  });

  it('a Toast instance re-arms its auto-dismiss after it was closed and reopened, and closing drops the pending timer', async () => {
    // Real timers: the bag stores Number(setTimeout()), which node's mock timers cannot represent.
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const closes = [];
    const bind = controller(toastController);
    const raw = (open) => ({ open, duration: 120, onOpenChange: (o) => closes.push(o) });
    bind(raw(true));
    await wait(40);
    bind(raw(false));
    await wait(140);
    assert.deepEqual(closes, [], 'the first timer must not fire after a manual close');
    bind(raw(true));
    await wait(60);
    assert.deepEqual(closes, []);
    await wait(120);
    assert.deepEqual(closes, [false], 'the reopened toast auto-dismisses after its full duration');
  });

  it('range DatePicker keeps one roving tab stop across both panels and does not shift the viewport inside the second panel', () => {
    const stops = (s) => s.panels.flatMap((p) => p.cells).filter((c) => c && c.tabIndex === 0).length;
    assert.equal(stops(getDatePickerState({ mode: 'range', open: true, year: 2026, month: 6, today: '2026-06-10' })), 1);
    assert.equal(stops(getDatePickerState({ mode: 'range', open: true, year: 2026, month: 6, focusedDay: 15, focusedPanel: 1 })), 1);

    const bind = controller(datePickerController);
    let b = bind({ mode: 'range', open: true, year: 2026, month: 6 });
    b.onFocusedDayChange({ year: 2026, month: 7, day: 15 });
    b = bind({ mode: 'range', open: true, year: 2026, month: 6 });
    assert.equal(b.snapshot.panels[0].month, 6, 'focus in the second panel keeps the visible months');
    const focused = b.snapshot.panels.map((p) => p.cells.filter((c) => c && c.tabIndex === 0).map((c) => `${c.month}-${c.day}`));
    assert.deepEqual(focused, [[], ['7-15']]);
  });

  it('group arrow keys resolve the tab that contains the event target and ignore targets outside the tabs', () => {
    const tab = (name) => {
      const el = { name, focused: false, clicked: false, focus() { this.focused = true; }, click() { this.clicked = true; }, getAttribute: (a) => (a === 'role' ? 'tab' : null) };
      el.contains = (n) => n === el || n === el.icon;
      el.icon = { inside: name };
      return el;
    };
    const [a, b, c] = [tab('a'), tab('b'), tab('c')];
    const group = { querySelectorAll: (sel) => (sel.startsWith('[role="tab"]') ? [a, b, c] : []) };
    handleGroupKeyDown({ key: 'ArrowRight', currentTarget: group, target: b.icon, preventDefault() {} });
    assert.equal(c.focused, true, 'ArrowRight from an icon inside tab b moves to tab c');
    assert.equal(b.focused, false);
    let prevented = false;
    handleGroupKeyDown({ key: 'ArrowRight', currentTarget: group, target: { outside: true }, preventDefault() { prevented = true; } });
    assert.equal(prevented, false);
  });

  it('React DatePicker types keep each @internal JSDoc on its own member', async () => {
    const out = placeInternalJsDoc('export interface XProps {\n  a?: string /** @internal */;\n  b?: number;\n  c?: boolean;\n}\n', 'export interface XProps {\n  a?: string; /** @internal */ b?: number;\n  c?: boolean;\n}\n');
    assert.equal(out, 'export interface XProps {\n  a?: string;\n  /** @internal */ b?: number;\n  c?: boolean;\n}\n');
    const res = await compileMitosis({ componentName: 'DatePicker', source: readComp('DatePicker'), targets: ['react'], checks: { lint: false, types: false, targets: false } });
    const code = res.artifacts.find((x) => x.target === 'react').code;
    assert.doesNotMatch(code, /\?: [^;\n]+ \/\*\* @internal \*\/;/, 'no trailing @internal comments');
    for (const key of ['selectedMonth', 'snapshot', 'onGridSelect']) assert.match(code, new RegExp(`/\\*\\* @internal \\*/ ${key}\\?:`), key);
    assert.match(code, /\n\s+today\?:/);
    assert.doesNotMatch(code, /@internal \*\/ today\?:/);
  });

  it('focus trap works in a document other than the global one (iframe ownerDocument)', () => {
    assert.equal(globalThis.document, undefined, 'node has no global document, like a parent realm without the iframe document');
    const frameDoc = { activeElement: null };
    const listeners = {};
    const el = (name) => ({ name, hasAttribute: () => false, getAttribute: () => null, focus() { frameDoc.activeElement = this; } });
    const [first, last] = [el('first'), el('last')];
    const outside = el('outside');
    frameDoc.activeElement = outside;
    const container = {
      ownerDocument: frameDoc,
      querySelectorAll: () => [first, last],
      contains: (n) => n === first || n === last,
      addEventListener: (t, fn) => { listeners[t] = fn; },
      removeEventListener: (t) => { delete listeners[t]; },
    };
    const release = createFocusTrap(container);
    assert.equal(frameDoc.activeElement, first, 'initial focus moves into the trap');
    last.focus();
    let prevented = false;
    listeners.keydown({ key: 'Tab', preventDefault: () => { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(frameDoc.activeElement, first, 'Tab from the last element wraps to the first');
    release();
    assert.equal(frameDoc.activeElement, outside, 'focus is restored inside the same document');
  });

  it('a named icon slot counts as an icon: shown without the prop and never next to the fallback icon', async () => {
    assert.equal(
      countIconSlotsInConditions('<template v-if="leftIcon">{{ leftIcon }}</template><template v-if="showLeftIcon && !leftIcon"><svg/></template>', 'vue3'),
      '<template v-if="(leftIcon || $slots.leftIcon)">{{ leftIcon }}</template><template v-if="showLeftIcon && !(leftIcon || $slots.leftIcon)"><svg/></template>'
    );
    assert.equal(countIconSlotsInConditions('{#if !icon}x{/if}{icon}', 'svelte'), '{#if !(icon || $$slots.icon)}x{/if}{icon}');
    assert.equal(
      countIconSlotsInConditions('<template v-if="type === \'icon\'"><template v-if="!icon"><svg/></template>{{ icon }}</template>', 'vue2'),
      '<template v-if="type === \'icon\'"><template v-if="!(icon || $scopedSlots.icon)"><svg/></template>{{ icon }}</template>'
    );
    assert.equal(
      countIconSlotsInConditions('<template v-if="type === \'icon\'"><template v-if="!icon"><svg/></template>{{ icon }}</template>', 'vue3'),
      '<template v-if="type === \'icon\'"><template v-if="!(icon || $slots.icon)"><svg/></template>{{ icon }}</template>'
    );
    assert.equal(
      countIconSlotsInConditions('{#if type === "icon"}{#if !icon}<svg/>{/if}{icon}{/if}', 'svelte'),
      '{#if type === "icon"}{#if !(icon || $$slots.icon)}<svg/>{/if}{icon}{/if}'
    );
    const slotRef = { vue3: '$slots', vue2: '$scopedSlots', svelte: '$$slots' };
    for (const name of ['Button', 'InputText']) {
      const res = await compileMitosis({ componentName: name, source: readComp(name), targets: ['vue3', 'vue2', 'svelte'], checks: { lint: false, types: false, targets: false } });
      for (const target of ['vue3', 'vue2', 'svelte']) {
        const code = res.artifacts.filter((a) => a.target === target).map((a) => a.code).join('\n');
        const expectedPattern = target === 'svelte'
          ? /\(leftIcon \|\| (?:\(__hasSlot_leftIcon !== false && )?\$\$slots\.leftIcon\)?/
          : new RegExp(`\\(leftIcon \\|\\| \\${slotRef[target]}\\.leftIcon\\)`);
        assert.match(code, expectedPattern, `${name} ${target}`);
        assert.doesNotMatch(code, target === 'svelte' ? /\{#if [^}]*!leftIcon\b/ : /v-if="[^"]*!leftIcon\b/, `${name} ${target}: fallback must also check the slot`);
      }
    }
  });
});


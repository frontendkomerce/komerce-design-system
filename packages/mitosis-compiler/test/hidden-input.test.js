import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis, getDatePickerState, getTimePickerState } from '../dist/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const TARGETS = ['react', 'vue3', 'svelte', 'vue2', 'angular'];
const readComp = (name) => fs.readFileSync(path.join(ROOT, 'src/components', `${name}.lite.tsx`), 'utf8');

const NAME_BINDING = {
  react: 'name={props.name}',
  vue3: ':name="name"',
  svelte: '{name}',
  vue2: ':name="name"',
  angular: '[attr.name]="name"',
};

const VALUE_BINDING = {
  InputDropdown: {
    react: 'value={props.value}',
    vue3: ':value="value"',
    svelte: '{value}',
    vue2: ':value="value"',
    angular: '[attr.value]="value"',
  },
  DatePicker: {
    react: 'value={props.snapshot.formValue}',
    vue3: ':value="snapshot.formValue"',
    svelte: 'value={snapshot.formValue}',
    vue2: ':value="snapshot.formValue"',
    angular: '[attr.value]="snapshot.formValue"',
  },
  TimePicker: {
    react: 'value={getTimePickerState(props).formValue}',
    vue3: ':value="getTimePickerState(props).formValue"',
    svelte: 'value={getTimePickerState(props).formValue}',
    vue2: ':value="getTimePickerState(props).formValue"',
    angular: '[attr.value]="getTimePickerState(props).formValue"',
  },
};

const CONDITIONAL = {
  react: 'props.name ?',
  vue3: 'v-if="name"',
  svelte: '{#if name}',
  vue2: 'v-if="name"',
  angular: '*ngIf="name"',
};

describe('Native form participation — hidden input for custom pickers', () => {
  for (const name of ['InputDropdown', 'DatePicker', 'TimePicker']) {
    it(`renders a conditional hidden input with name and value in all 5 targets (${name})`, async () => {
      const res = await compileMitosis({
        componentName: name,
        source: readComp(name),
        targets: TARGETS,
        normalize: true,
      });
      assert.strictEqual(res.success, true, `${name} failed to compile: ${JSON.stringify(res.errors)}`);
      for (const target of TARGETS) {
        const code = res.artifacts.find((a) => a.target === target).code;
        assert.ok(code.includes('type="hidden"'), `${name}/${target} missing hidden input`);
        assert.ok(code.includes(NAME_BINDING[target]), `${name}/${target} hidden input missing name binding`);
        assert.ok(code.includes(VALUE_BINDING[name][target]), `${name}/${target} hidden input missing value binding`);
        assert.ok(code.includes(CONDITIONAL[target]), `${name}/${target} hidden input must only render when name is set`);
      }
    });
  }

  it('keeps name off the picker trigger buttons while retaining id', () => {
    for (const name of ['DatePicker', 'TimePicker']) {
      const source = readComp(name);
      const button = source.split('\n').find((line) => line.includes('data-floating-anchor') && line.includes('<button'));
      assert.ok(button, `${name} trigger button not found`);
      assert.ok(button.includes('id={props.id}'), `${name} trigger button must keep id`);
      assert.ok(!button.includes('name={props.name}'), `${name} trigger button must not carry name`);
    }
  });
});

describe('getDatePickerState.formValue — canonical ISO value for form submission', () => {
  it('emits ISO values for single, month, year and range modes', () => {
    assert.strictEqual(getDatePickerState({ mode: 'single', value: '2026-03-09' }).formValue, '2026-03-09');
    assert.strictEqual(getDatePickerState({ mode: 'single', value: 0 }).formValue, '');
    assert.strictEqual(getDatePickerState({ mode: 'single' }).formValue, '');

    assert.strictEqual(getDatePickerState({ mode: 'month', value: '2026-03' }).formValue, '2026-03');
    assert.strictEqual(getDatePickerState({ mode: 'month', selectedMonth: 6, selectedYear: 2025 }).formValue, '2025-06');
    assert.strictEqual(getDatePickerState({ mode: 'month', month: 6, year: 2025 }).formValue, '', 'navigating months is not a selection');
    assert.strictEqual(getDatePickerState({ mode: 'month' }).formValue, '');

    assert.strictEqual(getDatePickerState({ mode: 'year', value: '2026' }).formValue, '2026');
    assert.strictEqual(getDatePickerState({ mode: 'year', selectedYear: 2027 }).formValue, '2027');
    assert.strictEqual(getDatePickerState({ mode: 'year', year: 2027 }).formValue, '', 'browsing the year grid is not a selection');
    assert.strictEqual(getDatePickerState({ mode: 'year' }).formValue, '');

    assert.strictEqual(
      getDatePickerState({ mode: 'range', value: '2026-03-09 – 2026-03-12' }).formValue,
      '2026-03-09/2026-03-12'
    );
    assert.strictEqual(
      getDatePickerState({ mode: 'range', year: 2025, month: 6, value: 25, endYear: 2025, endMonth: 7, endValue: 9 }).formValue,
      '2025-06-25/2025-07-09'
    );
    assert.strictEqual(getDatePickerState({ mode: 'range' }).formValue, '');
    assert.strictEqual(getDatePickerState({ mode: 'range', year: 2025, month: 6, value: 25, endValue: 0 }).formValue, '');
  });
});

describe('getTimePickerState.formValue — HH:mm or HH:mm:ss', () => {
  it('emits the selected time in the picker format and empty when no value is set', () => {
    assert.strictEqual(getTimePickerState({ value: '09:05' }).formValue, '09:05');
    assert.strictEqual(getTimePickerState({ value: '09:05:07', format: 'HH:mm:ss' }).formValue, '09:05:07');
    assert.strictEqual(getTimePickerState({ value: '09:05', format: 'HH:mm:ss' }).formValue, '09:05:00');
    assert.strictEqual(getTimePickerState({ value: '' }).formValue, '');
    assert.strictEqual(getTimePickerState({}).formValue, '');
  });
});

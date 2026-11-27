import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  bindControllerProps,
  buildCalendarPanel,
  compileMitosis,
  createFocusTrap,
  datePickerController,
  getChartTableModel,
  getDatePickerState,
  getGridKeyTarget,
  handleGridKeyDown,
  handleGroupKeyDown,
  sanitizeHref,
} from '../dist/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

function fakeItem(role, attrs = {}) {
  const el = {
    role,
    attrs: { role, ...attrs },
    focused: false,
    clicked: 0,
    focus() { this.focused = true; },
    click() { this.clicked += 1; },
    getAttribute(name) { return this.attrs[name] ?? null; },
  };
  return el;
}

function fakeGroup(items) {
  return {
    querySelectorAll(selector) {
      if (selector.startsWith('[role="tab"]')) return items.filter((i) => i.role === 'tab' && !i.attrs.disabled && i.attrs['aria-disabled'] !== 'true');
      return items.filter((i) => !i.attrs.disabled && i.attrs['aria-disabled'] !== 'true');
    },
  };
}

describe('chart data table model (screen-reader alternative)', () => {
  it('builds one column per series and fills gaps', () => {
    const model = getChartTableModel([{ label: 'Jan', values: [1, 2] }, { label: 'Feb', values: [3] }], ['Orders', 'Returns']);
    assert.deepEqual(model.headers, ['Label', 'Orders', 'Returns']);
    assert.deepEqual(model.rows.map((r) => [r.label, ...r.cells]), [['Jan', '1', '2'], ['Feb', '3', '—']]);
  });

  it('handles single values, scatter points and empty data', () => {
    assert.deepEqual(getChartTableModel([{ label: 'A', value: 5 }]).headers, ['Label', 'Value']);
    const scatter = getChartTableModel([{ x: 1, y: 2, series: 1 }], ['First', 'Second']);
    assert.deepEqual(scatter.headers, ['Label', 'X', 'Y']);
    assert.deepEqual([scatter.rows[0].label, ...scatter.rows[0].cells], ['Second', '1', '2']);
    assert.deepEqual(getChartTableModel(undefined).rows, []);
  });
});

describe('tab group keyboard', () => {
  it('moves only between enabled tabs, ignoring other buttons in the tablist', () => {
    const first = fakeItem('tab');
    const disabled = fakeItem('tab', { 'aria-disabled': 'true' });
    const stray = fakeItem('button');
    const last = fakeItem('tab');
    let prevented = false;
    handleGroupKeyDown({ key: 'ArrowRight', currentTarget: fakeGroup([first, disabled, stray, last]), target: first, preventDefault: () => { prevented = true; } });
    assert.equal(prevented, true);
    assert.equal(last.focused, true, 'skips the aria-disabled tab and the non-tab button');
    assert.equal(last.clicked, 1, 'automatic activation selects the focused tab');
    assert.equal(stray.focused, false);
  });

  it('falls back to buttons for groups without tabs (ToggleGroup)', () => {
    const a = fakeItem('button');
    const b = fakeItem('button');
    handleGroupKeyDown({ key: 'ArrowRight', currentTarget: fakeGroup([a, b]), target: a });
    assert.equal(b.focused, true);
    assert.equal(b.clicked, 0, 'non-tab buttons are focused, not activated');
  });
});

describe('sanitizeHref', () => {
  it('createFocusTrap honors [data-dialog-initial-focus], alertdialog [data-dialog-cancel], and skips disconnected trigger on cleanup', () => {
    const trigger = { isConnected: true, focused: 0, focus() { this.focused++; } };
    const closeBtn = { focused: 0, focus() { this.focused++; }, hasAttribute: () => false, getAttribute: () => null };
    const cancelBtn = { focused: 0, focus() { this.focused++; }, hasAttribute: () => false, getAttribute: () => null };
    const initialInput = { focused: 0, focus() { this.focused++; }, hasAttribute: () => false, getAttribute: () => null };
    const doc = { activeElement: trigger };
    const alertSurface = {
      ownerDocument: doc,
      contains: () => false,
      getAttribute: (k) => (k === 'role' ? 'alertdialog' : null),
      querySelectorAll: () => [closeBtn, cancelBtn],
      querySelector: (sel) => (sel.startsWith('[data-dialog-cancel]') ? cancelBtn : null),
      addEventListener() {},
      removeEventListener() {},
    };
    const stopAlert = createFocusTrap(alertSurface);
    assert.equal(cancelBtn.focused, 1, 'alertdialog focuses [data-dialog-cancel] before earlier buttons');
    assert.equal(closeBtn.focused, 0);
    trigger.isConnected = false;
    stopAlert();
    assert.equal(trigger.focused, 0, 'disconnected trigger is not refocused');

    const dialogSurface = {
      ownerDocument: doc,
      contains: () => false,
      getAttribute: () => 'dialog',
      querySelectorAll: () => [closeBtn, initialInput],
      querySelector: (sel) => (sel.startsWith('[data-dialog-initial-focus]') ? initialInput : null),
      addEventListener() {},
      removeEventListener() {},
    };
    const stopDialog = createFocusTrap(dialogSurface);
    assert.equal(initialInput.focused, 1, '[data-dialog-initial-focus] wins initial focus');
    stopDialog();
  });

  it('keeps safe absolute and relative links', () => {
    for (const href of ['https://komerce.id', 'http://a.b/c?d#e', 'mailto:a@b.c', 'tel:+62123', '/orders', './x', '../y', '#home', '?q=1', 'page.html', '//cdn.komerce.id/x']) {
      assert.equal(sanitizeHref(href), href);
    }
  });

  it('blocks script, data and obfuscated schemes and non-strings', () => {
    for (const href of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:alert(1)', 'java\nscript:x', 'data:text/html,<script>', 'vbscript:x', '', '   ', undefined, null, 42]) {
      assert.equal(sanitizeHref(href), '', String(href));
    }
  });
});

describe('DatePicker WAI-ARIA grid keyboard & roving tabindex', () => {
  it('getGridKeyTarget handles ArrowLeft/Right, ArrowUp/Down, Home/End, PageUp/PageDown, Shift+PageUp/PageDown across month/year/leap boundaries', () => {
    // ArrowLeft / ArrowRight (±1 day, month & year & leap-year boundaries)
    assert.deepEqual(getGridKeyTarget('ArrowLeft', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 6, day: 14 });
    assert.deepEqual(getGridKeyTarget('ArrowRight', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 6, day: 16 });
    assert.deepEqual(getGridKeyTarget('ArrowLeft', false, { year: 2025, month: 6, day: 1 }), { year: 2025, month: 5, day: 31 });
    assert.deepEqual(getGridKeyTarget('ArrowRight', false, { year: 2025, month: 6, day: 30 }), { year: 2025, month: 7, day: 1 });
    assert.deepEqual(getGridKeyTarget('ArrowLeft', false, { year: 2025, month: 1, day: 1 }), { year: 2024, month: 12, day: 31 });
    assert.deepEqual(getGridKeyTarget('ArrowRight', false, { year: 2025, month: 12, day: 31 }), { year: 2026, month: 1, day: 1 });
    assert.deepEqual(getGridKeyTarget('ArrowLeft', false, { year: 2024, month: 3, day: 1 }), { year: 2024, month: 2, day: 29 });
    assert.deepEqual(getGridKeyTarget('ArrowLeft', false, { year: 2025, month: 3, day: 1 }), { year: 2025, month: 2, day: 28 });
    assert.deepEqual(getGridKeyTarget('ArrowRight', false, { year: 2024, month: 2, day: 28 }), { year: 2024, month: 2, day: 29 });
    assert.deepEqual(getGridKeyTarget('ArrowRight', false, { year: 2024, month: 2, day: 29 }), { year: 2024, month: 3, day: 1 });
    assert.deepEqual(getGridKeyTarget('ArrowRight', false, { year: 2025, month: 2, day: 28 }), { year: 2025, month: 3, day: 1 });

    // ArrowUp / ArrowDown (±7 days, month & year boundaries)
    assert.deepEqual(getGridKeyTarget('ArrowUp', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 6, day: 8 });
    assert.deepEqual(getGridKeyTarget('ArrowDown', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 6, day: 22 });
    assert.deepEqual(getGridKeyTarget('ArrowUp', false, { year: 2025, month: 6, day: 3 }), { year: 2025, month: 5, day: 27 });
    assert.deepEqual(getGridKeyTarget('ArrowDown', false, { year: 2025, month: 6, day: 27 }), { year: 2025, month: 7, day: 4 });
    assert.deepEqual(getGridKeyTarget('ArrowUp', false, { year: 2025, month: 1, day: 5 }), { year: 2024, month: 12, day: 29 });
    assert.deepEqual(getGridKeyTarget('ArrowDown', false, { year: 2025, month: 12, day: 28 }), { year: 2026, month: 1, day: 4 });

    // Home / End (Sunday-first week start/end, in-month and crossing month/year boundaries)
    assert.deepEqual(getGridKeyTarget('Home', false, { year: 2025, month: 6, day: 18 }), { year: 2025, month: 6, day: 15 });
    assert.deepEqual(getGridKeyTarget('Home', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 6, day: 15 });
    assert.deepEqual(getGridKeyTarget('End', false, { year: 2025, month: 6, day: 18 }), { year: 2025, month: 6, day: 21 });
    assert.deepEqual(getGridKeyTarget('End', false, { year: 2025, month: 6, day: 21 }), { year: 2025, month: 6, day: 21 });
    assert.deepEqual(getGridKeyTarget('Home', false, { year: 2025, month: 5, day: 1 }), { year: 2025, month: 4, day: 27 });
    assert.deepEqual(getGridKeyTarget('End', false, { year: 2025, month: 6, day: 30 }), { year: 2025, month: 7, day: 5 });
    assert.deepEqual(getGridKeyTarget('Home', false, { year: 2025, month: 1, day: 1 }), { year: 2024, month: 12, day: 29 });
    assert.deepEqual(getGridKeyTarget('End', false, { year: 2025, month: 12, day: 31 }), { year: 2026, month: 1, day: 3 });

    // PageUp / PageDown (±1 month with day clamping & year boundaries)
    assert.deepEqual(getGridKeyTarget('PageUp', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 5, day: 15 });
    assert.deepEqual(getGridKeyTarget('PageDown', false, { year: 2025, month: 6, day: 15 }), { year: 2025, month: 7, day: 15 });
    assert.deepEqual(getGridKeyTarget('PageUp', false, { year: 2025, month: 1, day: 15 }), { year: 2024, month: 12, day: 15 });
    assert.deepEqual(getGridKeyTarget('PageDown', false, { year: 2025, month: 12, day: 15 }), { year: 2026, month: 1, day: 15 });
    assert.deepEqual(getGridKeyTarget('PageUp', false, { year: 2025, month: 5, day: 31 }), { year: 2025, month: 4, day: 30 });
    assert.deepEqual(getGridKeyTarget('PageDown', false, { year: 2025, month: 3, day: 31 }), { year: 2025, month: 4, day: 30 });
    assert.deepEqual(getGridKeyTarget('PageUp', false, { year: 2024, month: 3, day: 31 }), { year: 2024, month: 2, day: 29 });
    assert.deepEqual(getGridKeyTarget('PageUp', false, { year: 2025, month: 3, day: 31 }), { year: 2025, month: 2, day: 28 });
    assert.deepEqual(getGridKeyTarget('PageDown', false, { year: 2024, month: 1, day: 31 }), { year: 2024, month: 2, day: 29 });
    assert.deepEqual(getGridKeyTarget('PageDown', false, { year: 2025, month: 1, day: 31 }), { year: 2025, month: 2, day: 28 });
    assert.deepEqual(getGridKeyTarget('PageUp', false, { year: 2024, month: 2, day: 29 }), { year: 2024, month: 1, day: 29 });
    assert.deepEqual(getGridKeyTarget('PageDown', false, { year: 2024, month: 2, day: 29 }), { year: 2024, month: 3, day: 29 });

    // Shift+PageUp / Shift+PageDown (±1 year with leap-year Feb 29 clamping)
    assert.deepEqual(getGridKeyTarget('PageUp', true, { year: 2025, month: 6, day: 15 }), { year: 2024, month: 6, day: 15 });
    assert.deepEqual(getGridKeyTarget('PageDown', true, { year: 2025, month: 6, day: 15 }), { year: 2026, month: 6, day: 15 });
    assert.deepEqual(getGridKeyTarget('PageUp', true, { year: 2024, month: 2, day: 29 }), { year: 2023, month: 2, day: 28 });
    assert.deepEqual(getGridKeyTarget('PageDown', true, { year: 2024, month: 2, day: 29 }), { year: 2025, month: 2, day: 28 });

    // Unhandled keys return null
    assert.equal(getGridKeyTarget('Tab', false, { year: 2025, month: 6, day: 15 }), null);
    assert.equal(getGridKeyTarget('Escape', false, { year: 2025, month: 6, day: 15 }), null);
    assert.equal(getGridKeyTarget('Enter', false, { year: 2025, month: 6, day: 15 }), null);
  });

  it('enforces roving tabindex (selected day, else today, else day 1) and tracks focusedDay across months in controller', () => {
    const countTabZero = (panel) => panel.cells.filter((c) => c.tabIndex === 0);
    const allOthersMinusOne = (panel) => panel.cells.filter((c) => c.tabIndex !== 0).every((c) => c.tabIndex === -1);

    // 1. Selected day in month gets tabIndex 0
    const withSelected = buildCalendarPanel(2025, 6, { selectedKey: 20250615, todayKey: 20250625 });
    assert.equal(withSelected.focusedDay, 15);
    assert.equal(countTabZero(withSelected).length, 1);
    assert.equal(countTabZero(withSelected)[0].day, 15);
    assert.equal(countTabZero(withSelected)[0].isOutside, false);
    assert.equal(allOthersMinusOne(withSelected), true);
    assert.equal(withSelected.rows.length, 5);
    assert.ok(withSelected.rows.every((r) => r.cells.length === 7));

    // 2. No selection, today in month gets tabIndex 0
    const withToday = buildCalendarPanel(2025, 6, { selectedKey: 0, todayKey: 20250625 });
    assert.equal(withToday.focusedDay, 25);
    assert.equal(countTabZero(withToday).length, 1);
    assert.equal(countTabZero(withToday)[0].day, 25);
    assert.equal(allOthersMinusOne(withToday), true);

    // 3. Neither selection nor today in month -> day 1 gets tabIndex 0
    const fallbackDay1 = buildCalendarPanel(2025, 7, { selectedKey: 20250615, todayKey: 20250625 });
    assert.equal(fallbackDay1.focusedDay, 1);
    assert.equal(countTabZero(fallbackDay1).length, 1);
    assert.equal(countTabZero(fallbackDay1)[0].day, 1);
    assert.equal(countTabZero(fallbackDay1)[0].isOutside, false);
    assert.equal(allOthersMinusOne(fallbackDay1), true);

    // 4. Controller tracks focusedDay, shifts calendar month on cross-month key, and selects on Enter/Space
    let ctrl = {};
    const setCtrl = (fn) => { ctrl = fn(ctrl); };
    const selectedValues = [];
    const baseProps = {
      mode: 'single',
      open: true,
      defaultValue: '2025-06-30',
      today: '2025-06-25',
      onValueChange: (iso) => selectedValues.push(iso),
    };
    let bound = bindControllerProps(baseProps, ctrl, setCtrl, datePickerController);
    assert.equal(bound.focusedDay, 30);

    const cells = new Map();
    for (let d = 1; d <= 31; d++) {
      cells.set(d, { day: d, focused: false, focus() { this.focused = true; } });
    }
    const grid = {
      querySelector(sel) {
        const m = sel.match(/\[data-day="(\d+)"\]/);
        return m ? cells.get(Number(m[1])) ?? null : null;
      },
    };

    // ArrowRight on June 30 moves to July 1 and shifts calendar month to July 2025
    let prevented = false;
    handleGridKeyDown(
      { key: 'ArrowRight', shiftKey: false, currentTarget: grid, preventDefault: () => { prevented = true; } },
      bound.snapshot.panels[0],
      bound.onFocusedDayChange,
      bound.onSelect
    );
    assert.equal(prevented, true);
    assert.equal(cells.get(1).focused, true);

    bound = bindControllerProps(baseProps, ctrl, setCtrl, datePickerController);
    assert.equal(bound.month, 7);
    assert.equal(bound.year, 2025);
    assert.equal(bound.focusedDay, 1);
    assert.equal(bound.snapshot.monthLabel, 'July 2025');
    assert.equal(countTabZero(bound.snapshot.panels[0])[0].day, 1);

    // Enter selects the focused day (July 1, 2025)
    handleGridKeyDown(
      { key: 'Enter', currentTarget: grid, preventDefault: () => {} },
      bound.snapshot.panels[0],
      bound.onFocusedDayChange,
      bound.onSelect
    );
    bound = bindControllerProps(baseProps, ctrl, setCtrl, datePickerController);
    assert.equal(bound.value, 1);
    assert.equal(bound.selectedMonth, 7);
    assert.equal(bound.selectedYear, 2025);
    assert.deepEqual(selectedValues, ['2025-07-01']);

    // Space also selects the focused day
    handleGridKeyDown(
      { key: 'ArrowRight', shiftKey: false, currentTarget: grid, preventDefault: () => {} },
      bound.snapshot.panels[0],
      bound.onFocusedDayChange,
      bound.onSelect
    );
    bound = bindControllerProps(baseProps, ctrl, setCtrl, datePickerController);
    assert.equal(bound.focusedDay, 2);
    handleGridKeyDown(
      { key: ' ', currentTarget: grid, preventDefault: () => {} },
      bound.snapshot.panels[0],
      bound.onFocusedDayChange,
      bound.onSelect
    );
    bound = bindControllerProps(baseProps, ctrl, setCtrl, datePickerController);
    assert.equal(bound.value, 2);
    assert.deepEqual(selectedValues, ['2025-07-01', '2025-07-02']);
  });

  it('DatePicker renders role="grid" (aria-labelledby), role="row", and role="gridcell" with aria-selected and roving tabindex', async () => {
    const source = fs.readFileSync(path.join(ROOT, 'src/components/DatePicker.lite.tsx'), 'utf8');
    const res = await compileMitosis({
      componentName: 'DatePicker',
      source,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true },
      normalize: true,
    });
    assert.equal(res.success, true, JSON.stringify(res.errors));
    for (const art of res.artifacts.filter((a) => a.target === 'react' || /View\./.test(a.fileName))) {
      assert.match(art.code, /role="grid"/, `${art.target} missing role="grid"`);
      assert.match(art.code, /aria-labelledby/, `${art.target} missing aria-labelledby`);
      assert.match(art.code, /role="row"/, `${art.target} missing role="row"`);
      assert.match(art.code, /role="gridcell"/, `${art.target} missing role="gridcell"`);
      assert.match(art.code, /aria-selected/, `${art.target} missing aria-selected`);
    }
  });
});

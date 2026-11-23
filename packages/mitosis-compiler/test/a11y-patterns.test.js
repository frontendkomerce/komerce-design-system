import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getChartTableModel, handleGroupKeyDown, sanitizeHref } from '../dist/index.js';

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

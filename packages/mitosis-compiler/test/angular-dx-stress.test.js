import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as compiler from '../dist/index.js';

const { compileMitosis, getChartLineState } = compiler;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../..');

describe('Angular stress-test bug & DX regressions', () => {
  it('BUG-1: Angular host clears forwarded static id/name attributes so DOM has no duplicate id', async () => {
    const source = await fs.readFile(path.join(rootDir, 'src/components/InputText.lite.tsx'), 'utf-8');
    const res = await compileMitosis({
      componentName: 'InputText',
      source,
      targets: ['angular'],
      normalize: true,
    });
    assert.equal(res.success, true);
    const host = res.artifacts.find((a) => a.fileName === 'InputText.ts');
    assert.ok(host, 'expected Angular host artifact');
    assert.match(host.code, /'\[attr\.id\]':\s*'null'/, 'host should clear forwarded id attribute');
    assert.match(host.code, /'\[attr\.name\]':\s*'null'/, 'host should clear forwarded name attribute');
  });

  it('DX-5: parseDateRange splits en-dash, em-dash, and to/s/d ranges cleanly', () => {
    const parseDateRange = compiler.parseDateRange;
    assert.equal(typeof parseDateRange, 'function');
    assert.deepEqual(parseDateRange('2026-12-01 – 2026-12-10'), {
      start: '2026-12-01',
      end: '2026-12-10',
    });
    assert.deepEqual(parseDateRange('2026-12-01 to 2026-12-10'), {
      start: '2026-12-01',
      end: '2026-12-10',
    });
    assert.equal(parseDateRange(''), null);
    assert.equal(parseDateRange('2026-12-01'), null);
  });

  it('DX-6: getChartLineState passes pointIndex to formatTooltip', () => {
    const seen = [];
    getChartLineState(
      [
        { label: '1', values: [10, 20] },
        { label: '2', values: [30, 40] },
      ],
      undefined,
      undefined,
      undefined,
      (ctx) => {
        seen.push(ctx.pointIndex);
        return `#${ctx.pointIndex}:${ctx.label}`;
      },
      undefined,
      ['Register', 'Komisi']
    );
    assert.ok(seen.includes(0) && seen.includes(1), `expected pointIndex 0 and 1, got ${JSON.stringify(seen)}`);
  });

  it('DX-12: syncDropdownSearchFilter filters listbox options locally by default and resets on empty query', () => {
    const syncDropdownSearchFilter = compiler.syncDropdownSearchFilter;
    assert.equal(typeof syncDropdownSearchFilter, 'function');
    const makeOpt = (text, val) => ({
      textContent: text,
      hidden: false,
      style: { display: '' },
      getAttribute: (k) => (k === 'data-value' ? val : null),
    });
    const opts = [
      makeOpt('Komship', 'komship'),
      makeOpt('Komplace', 'boostr'),
      makeOpt('Kompack', 'kompack'),
      makeOpt('Komcards', 'komcard'),
    ];
    const listbox = { querySelectorAll: () => opts };
    syncDropdownSearchFilter(listbox, 'place', true);
    assert.deepEqual(
      opts.map((o) => !o.hidden),
      [false, true, false, false],
      'only Komplace should remain visible for query "place"'
    );
    syncDropdownSearchFilter(listbox, '', true);
    assert.deepEqual(
      opts.map((o) => !o.hidden),
      [true, true, true, true],
      'all options should be restored when query is cleared'
    );
  });

  it('BUG-3: InputDropdownItem shows visible keyboard focus, no duplicate keydown, and handleDropdownKeyDown skips hidden options', async () => {
    const dropdownSource = await fs.readFile(path.join(rootDir, 'src/components/InputDropdown.lite.tsx'), 'utf-8');
    const itemSource = await fs.readFile(path.join(rootDir, 'src/components/InputDropdownItem.lite.tsx'), 'utf-8');
    assert.doesNotMatch(
      dropdownSource,
      /handleDropdownKeyDown/,
      'InputDropdown.lite.tsx must not duplicate handleDropdownKeyDown (click-outside adapter already injects it)'
    );
    assert.match(
      itemSource,
      /kd:focus-visible:/,
      'InputDropdownItem.lite.tsx must include visible focus-visible styles for keyboard navigation'
    );

    let focused = null;
    const makeOpt = (label, hidden) => ({
      textContent: label,
      hidden,
      disabled: false,
      getAttribute: () => null,
      focus() { focused = label; },
    });
    const opts = [makeOpt('Komship', true), makeOpt('Komplace', false), makeOpt('Kompack', true)];
    const container = {
      querySelector: () => ({ querySelectorAll: () => opts }),
      ownerDocument: { activeElement: null },
    };
    compiler.handleDropdownKeyDown(
      { key: 'ArrowDown', preventDefault() {} },
      container,
      true,
      () => {}
    );
    assert.equal(focused, 'Komplace', 'ArrowDown must skip hidden options and focus Komplace');
  });
});

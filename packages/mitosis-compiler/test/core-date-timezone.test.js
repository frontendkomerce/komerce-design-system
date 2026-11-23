import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('core-date local timezone safety (TZ=America/Los_Angeles)', () => {
  it('createDatePickerFormatArg and getDatePickerState preserve local year/month/day west of UTC', () => {
    const script = `
      import assert from 'node:assert/strict';
      import { createDatePickerFormatArg, getDatePickerState, getToday } from '../dist/index.js';

      const arg = createDatePickerFormatArg({
        year: 2026,
        month: 3,
        day: 9,
        iso: '2026-03-09',
        formatted: 'March 09, 2026',
        time: '00:00:00',
        startDate: new Date(2026, 2, 9),
        endDate: null,
        range: '',
        mode: 'single',
        hasValue: true,
      });

      assert.strictEqual(arg.getFullYear(), 2026);
      assert.strictEqual(arg.getMonth(), 2);
      assert.strictEqual(arg.getDate(), 9);

      let capturedStart = null;
      let capturedEnd = null;
      getDatePickerState({
        mode: 'range',
        year: 2026,
        month: 3,
        value: 9,
        endYear: 2026,
        endMonth: 3,
        endValue: 15,
        displayValue: (d) => {
          capturedStart = d.startDate;
          capturedEnd = d.endDate;
          return d.formatted;
        },
      });
      assert.ok(capturedStart instanceof Date);
      assert.strictEqual(capturedStart.getFullYear(), 2026);
      assert.strictEqual(capturedStart.getMonth(), 2);
      assert.strictEqual(capturedStart.getDate(), 9);
      assert.ok(capturedEnd instanceof Date);
      assert.strictEqual(capturedEnd.getFullYear(), 2026);
      assert.strictEqual(capturedEnd.getMonth(), 2);
      assert.strictEqual(capturedEnd.getDate(), 15);

      const localToday = getToday(new Date('2026-03-09T02:00:00Z'));
      assert.deepStrictEqual(localToday, { year: 2026, month: 3, day: 8 });
    `;

    const res = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
      cwd: __dirname,
      env: { ...process.env, TZ: 'America/Los_Angeles' },
      encoding: 'utf8',
    });

    assert.strictEqual(res.status, 0, `Child process failed:\nSTDOUT: ${res.stdout}\nSTDERR: ${res.stderr}`);
  });
});

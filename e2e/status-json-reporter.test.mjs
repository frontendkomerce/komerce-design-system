import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import StatusJsonReporter from './status-json-reporter.ts';

const run = (statusDir, results) => {
  const reporter = new StatusJsonReporter({ framework: 'react', statusDir });
  for (const [file, title, status] of results) reporter.onTestEnd({ location: { file }, title }, { status });
  reporter.onEnd();
  return JSON.parse(fs.readFileSync(path.join(statusDir, 'react.json'), 'utf-8'));
};

test('a spec file run replaces its old statuses and keeps other specs', () => {
  const statusDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kd-e2e-status-'));
  try {
    run(statusDir, [
      ['/e2e/menu-item.e2e.ts', 'old title', 'failed'],
      ['/e2e/button.e2e.ts', 'clicks', 'passed'],
    ]);
    const after = run(statusDir, [['/e2e/menu-item.e2e.ts', 'new title', 'passed']]);
    assert.deepEqual(after['menu-item'], { 'new title': 'passed' });
    assert.deepEqual(after.button, { clicks: 'passed' });
  } finally {
    fs.rmSync(statusDir, { recursive: true, force: true });
  }
});

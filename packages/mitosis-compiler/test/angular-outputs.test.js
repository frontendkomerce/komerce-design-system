import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis, restoreSiblingOutputs } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('Angular sibling outputs', () => {
  it('maps (event) on kd-* tags back to their on<Name> outputs and leaves native tags alone', () => {
    const template = `<button (click)="a()"></button><kd-toast [open]="true" (close)="remove(item.id)" (openChange)="sync($event)"\n  (onAction)="x()"></kd-toast>`;
    const out = restoreSiblingOutputs(template);
    assert.match(out, /<button \(click\)="a\(\)">/);
    assert.match(out, /\(onClose\)="remove\(item\.id\)"/);
    assert.match(out, /\(onOpenChange\)="sync\(\$event\)"/);
    assert.match(out, /\(onAction\)="x\(\)"/);
    assert.doesNotMatch(out, /\(close\)=/);
  });

  it('wires ToastExample onClose to the Toast output in compiled Angular', async () => {
    const source = readFileSync(resolve(__dirname, '../../../src/examples/ToastExample.lite.tsx'), 'utf8').replace(/\.\.\/components\//g, './');
    const res = await compileMitosis({ componentName: 'ToastExample', source, targets: ['angular'], checks: { lint: false, types: false, targets: false } });
    const code = res.artifacts.find((a) => a.target === 'angular').code;
    assert.match(code, /<kd-toast\b[^>]*\(onClose\)="removeItem\(item\.id\)"/);
  });
});

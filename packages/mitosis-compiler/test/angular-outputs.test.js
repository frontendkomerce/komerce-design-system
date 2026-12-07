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

  it('R36: compiles every on[A-Z]* callback prop as @Output() EventEmitter (never @Input()) across Angular views and hosts', async () => {
    const expectedOutputs = {
      InputText: ['onValueChange', 'onChange', 'onBlur', 'onFocus'],
      InputDropdown: ['onValueChange', 'onSelect', 'onSearchChange', 'onOpenChange', 'onBlur'],
      DatePicker: ['onValueChange', 'onSelect', 'onOpenChange', 'onInputChange', 'onBlur'],
      TableEmpty: ['onCtaClick'],
      Dialog: ['onOpenChange', 'onClose', 'onCancel', 'onConfirm', 'onInteractOutside', 'onEscapeKeyDown'],
    };
    for (const [name, outputs] of Object.entries(expectedOutputs)) {
      const source = readFileSync(resolve(__dirname, `../../../src/components/${name}.lite.tsx`), 'utf8');
      const res = await compileMitosis({
        componentName: name,
        source,
        targets: ['angular'],
        normalize: true,
        checks: { lint: false, types: false, targets: true },
      });
      assert.equal(res.success, true, `${name} failed: ${JSON.stringify(res.errors)}`);
      for (const art of res.artifacts) {
        const badInputs = [...art.code.matchAll(/@Input\([^)]*\)\s+(on[A-Z]\w*)/g)].map((m) => m[1]);
        assert.deepEqual(badInputs, [], `${art.fileName} must not declare @Input() for callbacks`);
      }
      const publicArt = res.artifacts.find((a) => a.fileName === `${name}.ts`);
      assert.ok(publicArt, `missing public ${name}.ts`);
      for (const outName of outputs) {
        assert.match(
          publicArt.code,
          new RegExp(`@Output\\(\\)\\s+${outName}\\s*=\\s*new\\s+EventEmitter`),
          `${name}.ts missing @Output() ${outName}`
        );
      }
    }

    const tableEmptySrc = readFileSync(resolve(__dirname, '../../../src/components/TableEmpty.lite.tsx'), 'utf8');
    const tableEmptyRes = await compileMitosis({ componentName: 'TableEmpty', source: tableEmptySrc, targets: ['angular'], normalize: true });
    const tableEmptyCode = tableEmptyRes.artifacts[0].code;
    assert.match(tableEmptyCode, /\(click\)="(?:onCtaClick && )?this\.onCtaClick\.emit\(\)/);
    assert.doesNotMatch(tableEmptyCode, /onCtaClick\?\.\(\)/);

    const tableExSrc = readFileSync(resolve(__dirname, '../../../src/examples/TableExample.lite.tsx'), 'utf8').replace(/\.\.\/components\//g, './');
    const tableExRes = await compileMitosis({ componentName: 'TableExample', source: tableExSrc, targets: ['angular'], checks: { lint: false, types: false, targets: false } });
    assert.match(tableExRes.artifacts[0].code, /<kd-table-empty\b[^>]*\(onCtaClick\)="\s*showEmpty = false;\s*"/);
  });

  it('wraps @Output() EventEmitter references passed as callback values in __emit_* across controller and non-controller Angular components', async () => {
    const cases = [
      { name: 'InputDropdown', view: 'InputDropdownView.ts', wrapped: ['onOpenChange', 'onSelect'] },
      { name: 'Dialog', view: 'DialogView.ts', wrapped: ['onCancel', 'onClose', 'onOpenChange'] },
      { name: 'InputText', view: 'InputTextView.ts', wrapped: ['onValueChange', 'onChange'] },
      { name: 'ChartBar', view: 'ChartBarView.ts', wrapped: ['onZoomRangeChange'] },
      { name: 'StepperItem', view: 'StepperItem.ts', wrapped: ['onClick'] },
    ];
    for (const { name, view, wrapped } of cases) {
      const source = readFileSync(resolve(__dirname, `../../../src/components/${name}.lite.tsx`), 'utf8');
      const res = await compileMitosis({ componentName: name, source, targets: ['angular'], normalize: true, checks: { lint: false, types: false, targets: true } });
      assert.equal(res.success, true, `${name}: ${JSON.stringify(res.errors)}`);
      const art = res.artifacts.find((a) => a.fileName === view);
      assert.ok(art, `missing ${view}`);
      for (const cb of wrapped) {
        assert.match(art.code, new RegExp(`protected readonly __emit_${cb} = \\(value\\?: any\\) => this\\.${cb}\\.emit\\(value\\);`), `${view} missing __emit_${cb}`);
      }
    }
    const dialogView = (await compileMitosis({
      componentName: 'Dialog',
      source: readFileSync(resolve(__dirname, '../../../src/components/Dialog.lite.tsx'), 'utf8'),
      targets: ['angular'],
      normalize: true,
      checks: { lint: false, types: false },
    })).artifacts.find((a) => a.fileName === 'DialogView.ts').code;
    assert.match(dialogView, /onCancel:\s*__emit_onCancel/, 'Dialog object literal must preserve property key and wrap value');
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import {
  bindControllerProps,
  compileMitosis,
  extractPropsInterfaceInfo,
  inputDropdownController,
  inputFileInputController,
  inputOTPController,
  inputTextAreaController,
  inputTextController,
  sliderController,
  timePickerController,
  utilsModule,
} from '../dist/index.js';

const require_ = createRequire(import.meta.url);
const React = require_('react');
const ReactJsxRuntime = require_('react/jsx-runtime');
const { renderToStaticMarkup } = require_('react-dom/server');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../../..');
const readComp = (name) => readFileSync(resolve(ROOT, `src/components/${name}.lite.tsx`), 'utf8');
const ALL_TARGETS = ['react', 'vue3', 'svelte', 'vue2', 'angular'];

const F3_COMPONENTS = [
  {
    name: 'TimePicker',
    helper: 'getTimePickerState',
    snapshotType: 'TimePickerSnapshot',
    spec: timePickerController,
    sampleProps: { id: 'tp-1', name: 'deliveryTime', value: '09:15:30', selectedHour: 9, selectedMinute: 15, selectedSecond: 30, selectedPeriod: 'AM', format: 'HH:mm:ss', use12Hours: true, open: true, label: 'Delivery Time', showLabel: true, showHint: true, hint: (t) => `Selected: ${t.formatted}` },
    controlled: [
      [{ value: '09:15', format: 'HH:mm' }, (s) => assert.deepStrictEqual([s.displayText, s.hour, s.minute, s.formValue], ['09:15', 9, 15, '09:15'])],
      [{ value: '16:45', format: 'HH:mm' }, (s) => assert.deepStrictEqual([s.displayText, s.hour, s.minute, s.formValue], ['16:45', 16, 45, '16:45'])],
    ],
  },
  {
    name: 'InputText',
    helper: 'getInputState',
    snapshotType: 'InputSnapshot',
    spec: inputTextController,
    sampleProps: { id: 'it-1', name: 'email', value: 'alex@komerce.id', label: 'Email', showLabel: true, showHint: true, showCharacterCount: true, showLeftIcon: true, showRightIcon: true, maxLength: 120, hint: (v) => `Chars: ${v.length}` },
    controlled: [
      [{ value: 'hello', maxLength: 100, hint: (v) => `Len:${v.length}` }, (s) => assert.deepStrictEqual([s.countText, s.helpText, s.hasError], ['5 / 100', 'Len:5', false])],
      [{ value: 'komerce-design', maxLength: 100, hint: (v) => `Len:${v.length}`, error: true, errorMessage: 'Duplicate' }, (s) => assert.deepStrictEqual([s.countText, s.helpText, s.hasError], ['14 / 100', 'Duplicate', true])],
    ],
  },
  {
    name: 'InputTextArea',
    helper: 'getInputState',
    snapshotType: 'InputSnapshot',
    spec: inputTextAreaController,
    sampleProps: { id: 'ita-1', name: 'notes', value: 'Leave package at reception', label: 'Notes', showLabel: true, showHint: true, showCharacterCount: true, showLeftIcon: true, showRightIcon: true, maxLength: 200, hint: (v) => `Length: ${v.length}` },
    controlled: [
      [{ value: 'short', maxLength: 80, hint: (v) => `Note:${v}` }, (s) => assert.deepStrictEqual([s.countText, s.helpText], ['5 / 80', 'Note:short'])],
      [{ value: 'updated delivery instructions', maxLength: 80, hint: (v) => `Note:${v}` }, (s) => assert.deepStrictEqual([s.countText, s.helpText], ['29 / 80', 'Note:updated delivery instructions'])],
    ],
  },
  {
    name: 'InputDropdown',
    helper: 'getDropdownState',
    snapshotType: 'DropdownSnapshot',
    spec: inputDropdownController,
    sampleProps: { id: 'id-1', name: 'dept', value: 'eng', open: true, showLabel: true, showHint: true, showSearch: true, showLeftIcon: true, showRightIcon: true, label: 'Department', searchQuery: 'en', options: [{ label: 'Engineering', value: 'eng' }, { label: 'Design', value: 'des' }], hint: (v) => `Picked: ${v}` },
    controlled: [
      [{ value: 'eng', options: [{ label: 'Engineering', value: 'eng' }, { label: 'Design System', value: 'des' }], open: false, searchQuery: '' }, (s) => assert.deepStrictEqual([s.displayText, s.selectedLabel, s.isOpen], ['Engineering', 'Engineering', false])],
      [{ value: 'des', options: [{ label: 'Engineering', value: 'eng' }, { label: 'Design System', value: 'des' }], open: true, searchQuery: 'des' }, (s) => assert.deepStrictEqual([s.displayText, s.selectedLabel, s.isOpen, s.filtered.length], ['Design System', 'Design System', true, 1])],
    ],
  },
  {
    name: 'Slider',
    helper: 'getSliderState',
    snapshotType: 'SliderSnapshot',
    spec: sliderController,
    sampleProps: { id: 'sl-1', name: 'volume', value: 40, min: 0, max: 100, showLabel: true, showValue: true, showHint: true, label: (v) => `Volume (${v}%)`, formatValue: (v) => `${v} dB`, hint: (v) => `Level: ${v}` },
    controlled: [
      [{ value: 25, min: 0, max: 100, label: (v) => `Volume ${v}%`, formatValue: (v) => `${v} dB` }, (s) => assert.deepStrictEqual([s.pct, s.barStyle.width, s.thumbStyle.left, s.resolvedLabel, s.displayValue], [25, '25%', '25%', 'Volume 25%', '25 dB'])],
      [{ value: 80, min: 0, max: 100, label: (v) => `Volume ${v}%`, formatValue: (v) => `${v} dB` }, (s) => assert.deepStrictEqual([s.pct, s.barStyle.width, s.thumbStyle.left, s.resolvedLabel, s.displayValue], [80, '80%', '80%', 'Volume 80%', '80 dB'])],
    ],
  },
  {
    name: 'InputFileInput',
    helper: 'getFileState',
    snapshotType: 'FileSnapshot',
    spec: inputFileInputController,
    sampleProps: { id: 'ifi-1', name: 'attachment', value: 'invoice-q1.pdf', fileName: 'invoice-q1.pdf', label: 'Attachment', showLabel: true, showHint: true, hint: (f) => `File: ${f}` },
    controlled: [
      [{ value: 'invoice-q1.pdf', hint: (f) => `File: ${f}` }, (s) => assert.deepStrictEqual([s.hasFile, s.displayName, s.helpText], [true, 'invoice-q1.pdf', 'File: invoice-q1.pdf'])],
      [{ value: 'invoice-q2.pdf', hint: (f) => `File: ${f}` }, (s) => assert.deepStrictEqual([s.hasFile, s.displayName, s.helpText], [true, 'invoice-q2.pdf', 'File: invoice-q2.pdf'])],
      [{ value: '', hint: (f) => `File: ${f}` }, (s) => assert.deepStrictEqual([s.hasFile, s.displayName], [false, 'No file chosen'])],
    ],
  },
  {
    name: 'InputOTP',
    helper: 'getOtpState',
    snapshotType: 'OtpSnapshot',
    spec: inputOTPController,
    sampleProps: { id: 'otp-1', name: 'otp', value: '482910', length: 6, label: 'Verification Code', showLabel: true, showHint: true, hint: (v) => `Digits: ${v}` },
    controlled: [
      [{ value: '12', length: 4, hint: (v) => `Code:${v}` }, (s) => assert.deepStrictEqual([s.digits.map((d) => d.char), s.helpText], [['1', '2', '', ''], 'Code:12'])],
      [{ value: '9876', length: 4, hint: (v) => `Code:${v}` }, (s) => assert.deepStrictEqual([s.digits.map((d) => d.char), s.helpText], [['9', '8', '7', '6'], 'Code:9876'])],
    ],
  },
];

function loadReactComponent(reactTsxCode, utilsOverride = utilsModule) {
  const stripped = reactTsxCode.replace(/['"]use client['"];?/g, '');
  const transpiled = ts.transpileModule(stripped, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', transpiled)(
    (id) => {
      if (id === 'react') return React;
      if (id === 'react-dom') return { renderToStaticMarkup };
      if (id === 'react/jsx-runtime' || id === 'react/jsx-dev-runtime') return ReactJsxRuntime;
      if (id.includes('utils')) return utilsOverride;
      throw new Error(`Unexpected require: ${id}`);
    },
    mod,
    mod.exports
  );
  return mod.exports.default || mod.exports;
}

describe('Task F3 — compute view state once per render in controller.resolve', () => {
  it('compiled View for all 7 components in all 5 targets contains 0 calls of its state helper, reads snapshot, and hides snapshot from public host props, React .d.ts, and docs props tables', async () => {
    for (const { name, helper, snapshotType } of F3_COMPONENTS) {
      const source = readComp(name);
      assert.ok(!source.includes(`${helper}(`), `${name}.lite.tsx must contain 0 calls to ${helper}(...)`);
      assert.match(source, new RegExp(`/\\*\\*\\s*@internal\\s*\\*/\\s*snapshot\\?:\\s*${snapshotType}\\b`));

      const ifaceInfo = extractPropsInterfaceInfo(source);
      assert.ok(ifaceInfo && ifaceInfo.keys.includes('snapshot') && !ifaceInfo.publicKeys.includes('snapshot'));

      const res = await compileMitosis({
        componentName: name,
        source,
        targets: ALL_TARGETS,
        checks: { lint: true, types: true, targets: true },
        normalize: true,
      });
      assert.strictEqual(res.success, true, `${name} compile failed: ${JSON.stringify(res.errors)}`);

      for (const target of ALL_TARGETS) {
        const targetArts = res.artifacts.filter((a) => a.target === target);
        const viewArt = target === 'react' ? targetArts.find((a) => a.fileName === `${name}.tsx`) : targetArts.find((a) => a.fileName.startsWith(`${name}View.`));
        assert.ok(viewArt && !viewArt.code.includes(`${helper}(`), `${name} [${target}] View must not call ${helper}(`);
        assert.match(viewArt.code, /\bsnapshot\./, `${name} [${target}] View must read snapshot.<field>`);

        if (target === 'vue3' || target === 'vue2') {
          const hostArt = targetArts.find((a) => a.fileName === `${name}.vue`);
          const hostProps = JSON.parse(hostArt.code.match(/props:\s*(\[[^\]]*\])/)[1]);
          assert.ok(!hostProps.includes('snapshot'), `${name} [${target}] host props must not expose snapshot`);
        } else if (target === 'angular') {
          const hostArt = targetArts.find((a) => a.fileName === `${name}.ts`);
          const hostInputs = JSON.parse(hostArt.code.match(/const INPUTS = (\[[^\]]*\]);/)[1]);
          assert.ok(!hostInputs.includes('snapshot'), `${name} [angular] host INPUTS must not expose snapshot`);
          assert.doesNotMatch(hostArt.code, /@Input\(\)\s+snapshot\b/);
        } else if (target === 'react') {
          assert.match(viewArt.code, new RegExp(`/\\*\\* @internal \\*/ snapshot\\?:\\s*${snapshotType}\\b`));
        }
      }
    }
  });

  it('updates snapshot when controlled value changes between two renders for each of the 7 components', () => {
    for (const { name, spec, controlled } of F3_COMPONENTS) {
      let state = {};
      const set = (u) => { state = u(state); };
      for (const [rawProps, verify] of controlled) {
        const resolved = bindControllerProps(rawProps, state, set, spec);
        assert.ok(resolved.snapshot, `${name} must resolve snapshot`);
        verify(resolved.snapshot);
      }
    }
  });

  it('produces identical React SSR markup before and after F3 for both default-only ({ id }) and populated props across all 7 components', async () => {
    for (const { name, helper, sampleProps } of F3_COMPONENTS) {
      const currentSource = readComp(name);
      const legacySource = currentSource
        .replace(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/utils['"]/, (full, inner) =>
          inner.includes(helper) ? full : `import { ${helper}, ${inner.trim()} } from './utils'`
        )
        .replace(/\bprops\.snapshot\./g, `${helper}(props).`);

      const [legacyCompiled, afterCompiled] = await Promise.all([
        compileMitosis({ componentName: name, source: legacySource, targets: ['react'], checks: { lint: false, types: false, targets: false }, normalize: true }),
        compileMitosis({ componentName: name, source: currentSource, targets: ['react'], checks: { lint: false, types: false, targets: false }, normalize: true }),
      ]);
      assert.strictEqual(legacyCompiled.success, true);
      assert.strictEqual(afterCompiled.success, true);

      const ctrlKey = `${name.charAt(0).toLowerCase()}${name.slice(1)}Controller`;
      const baseSpec = utilsModule[ctrlKey];
      const legacySpec = {
        ...baseSpec,
        resolve: baseSpec.resolve ? (ctx) => { baseSpec.resolve(ctx); delete ctx.resolved.snapshot; } : undefined,
      };
      const LegacyComp = loadReactComponent(legacyCompiled.artifacts[0].code, { ...utilsModule, [ctrlKey]: legacySpec });
      const AfterComp = loadReactComponent(afterCompiled.artifacts[0].code, utilsModule);

      // R2: Default-only props ({ id }); note: stepMinute is intentionally excluded from old-vs-new identity because old useDefaultProps minuteStep: 1 shadowed stepMinute (R6).
      const defaultPropsOnly = { id: `${name.toLowerCase()}-default` };
      assert.strictEqual(
        renderToStaticMarkup(React.createElement(AfterComp, defaultPropsOnly)),
        renderToStaticMarkup(React.createElement(LegacyComp, defaultPropsOnly)),
        `${name} default-props ({ id }) SSR markup must remain identical`
      );

      // Populated props
      assert.strictEqual(
        renderToStaticMarkup(React.createElement(AfterComp, sampleProps)),
        renderToStaticMarkup(React.createElement(LegacyComp, sampleProps)),
        `${name} populated SSR markup must remain identical`
      );
    }
  });

  it('TimePicker React SSR honors stepMinute when minuteStep is omitted and lets explicit minuteStep win', async () => {
    const res = await compileMitosis({ componentName: 'TimePicker', source: readComp('TimePicker'), targets: ['react'], checks: { lint: false, types: false, targets: false }, normalize: true });
    assert.strictEqual(res.success, true);
    const TimePicker = loadReactComponent(res.artifacts[0].code, utilsModule);
    const minLabels = (props) => {
      const html = renderToStaticMarkup(React.createElement(TimePicker, props));
      return [...html.split('>MIN</span>')[1].split('</div>')[0].matchAll(/>(\d{2})<\/button>/g)].map((m) => m[1]);
    };
    assert.deepStrictEqual(minLabels({ id: 'tp-step', open: true, stepMinute: 15 }), ['00', '15', '30', '45']);
    assert.deepStrictEqual(minLabels({ id: 'tp-step', open: true, minuteStep: 5, stepMinute: 15 }), ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55']);
  });
});

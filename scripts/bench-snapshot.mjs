#!/usr/bin/env node
/**
 * Reproducible render benchmark for Task F3 (view-state snapshot computed once in controller.resolve).
 * Usage: direnv exec ~/komerce/supernova node scripts/bench-snapshot.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const compilerReq = createRequire(resolve(ROOT, 'packages/mitosis-compiler/package.json'));
const React = compilerReq('react');
const ts = compilerReq('typescript');
const { compileMitosis, utilsModule } = await import(
  resolve(ROOT, 'packages/mitosis-compiler/dist/index.js')
);

const F3_COMPONENTS = [
  {
    name: 'TimePicker',
    helper: 'getTimePickerState',
    sampleProps: (i) => ({
      id: 'tp-bench',
      name: 'deliveryTime',
      value: i % 2 === 0 ? '09:15:30' : '16:45:10',
      selectedHour: i % 2 === 0 ? 9 : 16,
      selectedMinute: i % 2 === 0 ? 15 : 45,
      selectedSecond: i % 2 === 0 ? 30 : 10,
      selectedPeriod: i % 2 === 0 ? 'AM' : 'PM',
      format: 'HH:mm:ss',
      use12Hours: true,
      open: true,
      label: 'Delivery Time',
      showLabel: true,
      showHint: true,
      hint: (t) => `Selected: ${t.formatted}`,
    }),
  },
  {
    name: 'InputText',
    helper: 'getInputState',
    sampleProps: (i) => ({
      id: 'it-bench',
      name: 'email',
      value: i % 2 === 0 ? 'alex@komerce.id' : 'partner@komerce.id',
      label: 'Email',
      showLabel: true,
      showHint: true,
      showCharacterCount: true,
      showLeftIcon: true,
      showRightIcon: true,
      maxLength: 120,
      hint: (v) => `Chars: ${v.length}`,
    }),
  },
  {
    name: 'InputTextArea',
    helper: 'getInputState',
    sampleProps: (i) => ({
      id: 'ita-bench',
      name: 'notes',
      value: i % 2 === 0 ? 'Leave package at reception' : 'Call courier on arrival',
      label: 'Notes',
      showLabel: true,
      showHint: true,
      showCharacterCount: true,
      showLeftIcon: true,
      showRightIcon: true,
      maxLength: 200,
      hint: (v) => `Length: ${v.length}`,
    }),
  },
  {
    name: 'InputDropdown',
    helper: 'getDropdownState',
    sampleProps: (i) => ({
      id: 'id-bench',
      name: 'dept',
      value: i % 2 === 0 ? 'eng' : 'ops',
      open: true,
      showLabel: true,
      showHint: true,
      showSearch: true,
      showLeftIcon: true,
      showRightIcon: true,
      label: 'Department',
      searchQuery: i % 2 === 0 ? 'en' : 'op',
      options: [
        { label: 'Engineering', value: 'eng' },
        { label: 'Design', value: 'des' },
        { label: 'Operations', value: 'ops' },
        { label: 'Marketing', value: 'mkt' },
      ],
      hint: (v) => `Picked: ${v}`,
    }),
  },
  {
    name: 'Slider',
    helper: 'getSliderState',
    sampleProps: (i) => ({
      id: 'sl-bench',
      name: 'volume',
      value: (i * 17) % 100,
      min: 0,
      max: 100,
      showLabel: true,
      showValue: true,
      showHint: true,
      label: (v) => `Volume (${v}%)`,
      formatValue: (v) => `${v} dB`,
      hint: (v) => `Level: ${v}`,
    }),
  },
  {
    name: 'InputFileInput',
    helper: 'getFileState',
    sampleProps: (i) => ({
      id: 'ifi-bench',
      name: 'attachment',
      value: i % 2 === 0 ? 'invoice-q1.pdf' : 'manifest-q2.pdf',
      fileName: i % 2 === 0 ? 'invoice-q1.pdf' : 'manifest-q2.pdf',
      label: 'Attachment',
      showLabel: true,
      showHint: true,
      hint: (f) => `File: ${f}`,
    }),
  },
  {
    name: 'InputOTP',
    helper: 'getOtpState',
    sampleProps: (i) => ({
      id: 'otp-bench',
      name: 'otp',
      value: i % 2 === 0 ? '482910' : '193847',
      length: 6,
      label: 'Verification Code',
      showLabel: true,
      showHint: true,
      hint: (v) => `Digits: ${v}`,
    }),
  },
];

function createFastRenderRunner(reactTsxCode, utilsOverride = utilsModule) {
  const stripped = reactTsxCode.replace(/['"]use client['"];?/g, '');
  const transpiled = ts.transpileModule(stripped, {
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  let hookState = {};
  const setHookState = (u) => {
    hookState = typeof u === 'function' ? u(hookState) : u;
  };
  const FastReact = {
    ...React,
    useState: (init) => {
      hookState = typeof init === 'function' ? init() : init;
      return [hookState, setHookState];
    },
    useEffect: () => {},
    useId: () => 'kd-bench-id',
    useRef: (init) => ({ current: init }),
    forwardRef: (fn) => (props) => fn(props, null),
    createElement: (type, props, ...children) => ({ type, props, children }),
  };
  const FastJsx = {
    jsx: (type, props, key) => ({ type, props, key }),
    jsxs: (type, props, key) => ({ type, props, key }),
    Fragment: 'Fragment',
  };
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', transpiled);
  fn(
    (id) => {
      if (id === 'react') return FastReact;
      if (id === 'react/jsx-runtime' || id === 'react/jsx-dev-runtime') return FastJsx;
      if (id.includes('utils')) return utilsOverride;
      throw new Error(`Unexpected require in fast render runner: ${id}`);
    },
    mod,
    mod.exports
  );
  return mod.exports.default || mod.exports;
}

const WARMUP = 200;
const ITERATIONS = 2000;

console.log('| Component | Helper | Before (µs/render) | After (µs/render) | Speedup |');
console.log('|---|---|---:|---:|---:|');

for (const { name, helper, sampleProps } of F3_COMPONENTS) {
  const currentSource = readFileSync(resolve(ROOT, `src/components/${name}.lite.tsx`), 'utf8');
  const legacySource = currentSource
    .replace(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/utils['"]/, (full, inner) =>
      inner.includes(helper) ? full : `import { ${helper}, ${inner.trim()} } from './utils'`
    )
    .replace(/\bprops\.snapshot\./g, `${helper}(props).`);

  const [legacyCompiled, afterCompiled] = await Promise.all([
    compileMitosis({ componentName: name, source: legacySource, targets: ['react'], checks: { lint: false, types: false, targets: false }, normalize: true }),
    compileMitosis({ componentName: name, source: currentSource, targets: ['react'], checks: { lint: false, types: false, targets: false }, normalize: true }),
  ]);

  const ctrlKey = `${name.charAt(0).toLowerCase()}${name.slice(1)}Controller`;
  const baseSpec = utilsModule[ctrlKey];
  const legacySpec = {
    ...baseSpec,
    resolve: baseSpec.resolve ? (ctx) => { baseSpec.resolve(ctx); delete ctx.resolved.snapshot; } : undefined,
  };
  const legacyUtils = { ...utilsModule, [ctrlKey]: legacySpec };

  const runLegacy = createFastRenderRunner(legacyCompiled.artifacts[0].code, legacyUtils);
  const runAfter = createFastRenderRunner(afterCompiled.artifacts[0].code, utilsModule);

  for (let i = 0; i < WARMUP; i++) {
    runLegacy(sampleProps(i));
    runAfter(sampleProps(i));
  }

  const t0 = performance.now();
  for (let i = 0; i < ITERATIONS; i++) runLegacy(sampleProps(i));
  const beforeUs = ((performance.now() - t0) * 1000) / ITERATIONS;

  const t1 = performance.now();
  for (let i = 0; i < ITERATIONS; i++) runAfter(sampleProps(i));
  const afterUs = ((performance.now() - t1) * 1000) / ITERATIONS;

  console.log(
    `| ${name} | \`${helper}\` | ${beforeUs.toFixed(2)} µs | ${afterUs.toFixed(2)} µs | ${(beforeUs / afterUs).toFixed(2)}x |`
  );
}

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Vue2 from 'vue2';
import { parse as parseVue2 } from 'vue2/compiler-sfc';
import { compileScript, parse as parseVue3 } from '@vue/compiler-sfc';
import ts from 'typescript';
import { compileMitosis, extractPropsInterfaceInfo, getUtilsSource } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../../..');
const docsRequire = createRequire(join(ROOT, 'tools/toolchain/package.json'));
const vue3Require = createRequire(join(ROOT, 'apps/docs-vue3/package.json'));
const VUE_TSC_BIN = join(ROOT, 'tools/toolchain/node_modules/.bin/vue-tsc');
const SVELTE_CHECK_BIN = join(ROOT, 'tools/toolchain/node_modules/.bin/svelte-check');
const CONTROLLER_JS = pathToFileURL(resolve(__dirname, '../dist/utils-headless.js')).href;
const readComp = (name) => readFileSync(join(ROOT, `src/components/${name}.lite.tsx`), 'utf8');
const transpileTs = (code) =>
  ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;

function typecheckVueWithPlainTsc(hostSfcCode, consumerCode) {
  const { descriptor } = parseVue3(hostSfcCode, { filename: 'DatePicker.vue' });
  const hostTs = compileScript(descriptor, { id: 'dp-f2' }).content;
  const vueDts = resolve(dirname(vue3Require.resolve('vue')), 'dist/vue.d.ts');
  const opts = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    paths: { vue: [vueDts] },
  };
  const dir = join(ROOT, 'library/vue3/dist');
  const virtual = new Map([
    [join(dir, 'DatePicker.ts'), hostTs],
    [join(dir, 'utils.ts'), getUtilsSource()],
    [join(dir, '__shims.d.ts'), 'declare module "*.vue" { const c: any; export default c; }'],
    [join(dir, 'consumer.ts'), consumerCode],
  ]);
  const host = ts.createCompilerHost(opts);
  const origGet = host.getSourceFile.bind(host);
  const origExists = host.fileExists.bind(host);
  const origRead = host.readFile.bind(host);
  host.getSourceFile = (f, l, ...r) => (virtual.has(resolve(f)) ? ts.createSourceFile(f, virtual.get(resolve(f)), l) : origGet(f, l, ...r));
  host.fileExists = (f) => virtual.has(resolve(f)) || origExists(f);
  host.readFile = (f) => virtual.get(resolve(f)) ?? origRead(f);
  const prog = ts.createProgram([...virtual.keys()], opts, host);
  return ts.getPreEmitDiagnostics(prog).map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' '));
}

function runVueTscConsumer(target, hostCode, viewCode, consumerTs, consumerVue) {
  const dir = mkdtempSync(join(ROOT, `tools/toolchain/.tmp-vuetsc-${target}-`));
  const vue3Dir = dirname(vue3Require.resolve('vue/package.json'));
  try {
    writeFileSync(join(dir, 'DatePicker.vue'), hostCode);
    writeFileSync(
      join(dir, 'DatePickerView.vue'),
      target === 'vue3' ? viewCode : '<template><div /></template>\n<script lang="ts">\nexport default { name: "kd-date-picker-view" };\n</script>\n'
    );
    writeFileSync(join(dir, 'utils.ts'), getUtilsSource());
    writeFileSync(join(dir, 'consumer.ts'), consumerTs);
    writeFileSync(join(dir, 'Consumer.vue'), consumerVue);
    const compilerOptions = {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true, noImplicitAny: false,
      noEmit: true, skipLibCheck: true, paths: { vue: [join(vue3Dir, 'dist/vue.d.ts')] },
    };
    writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions, include: ['consumer.ts', 'Consumer.vue'] }));
    return execFileSync(VUE_TSC_BIN, ['--noEmit', '-p', join(dir, 'tsconfig.json')], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function runSvelteCheckConsumer(hostCode, viewCode, consumerSvelte) {
  const dir = mkdtempSync(join(ROOT, 'tools/toolchain/.tmp-sveltecheck-'));
  try {
    writeFileSync(join(dir, 'DatePicker.svelte'), hostCode);
    writeFileSync(join(dir, 'DatePickerView.svelte'), viewCode);
    writeFileSync(join(dir, 'utils.ts'), getUtilsSource());
    writeFileSync(join(dir, 'Consumer.svelte'), consumerSvelte);
    const compilerOptions = { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: false, noImplicitAny: false, noEmit: true, skipLibCheck: true };
    writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions, include: ['Consumer.svelte'] }));
    return execFileSync(SVELTE_CHECK_BIN, ['--workspace', dir, '--tsconfig', './tsconfig.json'], { encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function typecheckAngularConsumer(hostCode, viewCode, templateExpr) {
  const ngc = await import(pathToFileURL(join(ROOT, 'tools/toolchain/node_modules/@angular/compiler-cli/bundles/index.js')).href);
  const ngCore = join(ROOT, 'tools/toolchain/node_modules/@angular/core');
  const ngCommon = join(ROOT, 'tools/toolchain/node_modules/@angular/common');
  const dir = join(ROOT, 'library/angular/dist');
  const consumerCode = `import { Component, NgModule } from "@angular/core";\nimport { DatePickerModule } from "./DatePicker";\n@Component({ standalone: false, selector: "kd-consumer", template: \`<kd-date-picker ${templateExpr}></kd-date-picker>\` })\nexport class ConsumerComp {}\n@NgModule({ declarations: [ConsumerComp], imports: [DatePickerModule] })\nexport class ConsumerModule {}`;
  const virtual = new Map([
    [join(dir, 'utils.ts'), getUtilsSource()],
    [join(dir, 'DatePickerView.ts'), viewCode],
    [join(dir, 'DatePicker.ts'), hostCode],
    [join(dir, '__Consumer.ts'), consumerCode],
  ]);
  const opts = {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true, strict: false, noImplicitAny: false, strictTemplates: true, strictInputTypes: true,
    fullTemplateTypeCheck: true, skipLibCheck: true, rootDir: dir, outDir: join(dir, '.tmp-ngc'),
    paths: { '@angular/core': [ngCore], '@angular/common': [ngCommon] },
  };
  const host = ngc.createCompilerHost({ options: opts });
  const origGet = host.getSourceFile.bind(host);
  const origExists = host.fileExists.bind(host);
  const origRead = host.readFile.bind(host);
  host.getSourceFile = (f, l, ...r) => (virtual.has(resolve(f)) ? ts.createSourceFile(f, virtual.get(resolve(f)), l, true) : origGet(f, l, ...r));
  host.fileExists = (f) => virtual.has(resolve(f)) || origExists(f);
  host.readFile = (f) => virtual.get(resolve(f)) ?? origRead(f);
  host.writeFile = () => {};
  const res = ngc.performCompilation({ rootNames: [...virtual.keys()], options: opts, host });
  return (res.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error).map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' '));
}

function assertTypedHostComponent(name, res, info) {
  const internalKeys = info.keys.filter((k) => !info.publicKeys.includes(k));
  for (const target of ['vue3', 'vue2']) {
    const host = res.artifacts.find((a) => a.target === target && a.fileName === `${name}.vue`).code;
    assert.match(host, new RegExp(`export interface ${name}Props\\b`));
    for (const k of info.publicKeys) assert.match(host, new RegExp(`\\b${k}:\\s*\\{\\s*type:\\s*null as unknown as PropType<${name}Props\\['${k}'\\]>\\s*\\}`));
    for (const ik of internalKeys) assert.doesNotMatch(host, new RegExp(`\\b${ik}\\b`));
  }
  const ngHost = res.artifacts.find((a) => a.target === 'angular' && a.fileName === `${name}.ts`).code;
  assert.match(ngHost, new RegExp(`export interface ${name}Props\\b`));
  for (const k of info.publicKeys.filter((k) => !info.outputKeys.includes(k))) assert.match(ngHost, new RegExp(`@Input\\(\\)\\s+${k}:\\s*${name}Props\\['${k}'\\]\\s*=\\s*undefined;`));
  for (const ik of internalKeys) assert.doesNotMatch(ngHost, new RegExp(`@Input\\(\\)\\s+${ik}\\b`));
  const svelteHost = res.artifacts.find((a) => a.target === 'svelte' && a.fileName === `${name}.svelte`).code;
  assert.match(svelteHost, new RegExp(`export interface ${name}Props\\b`));
  assert.match(svelteHost, new RegExp(`type\\s+\\$\\$Props\\s*=\\s*${name}Props;`));
  assert.match(svelteHost, /Object\.entries\(\$\$props\)/);
  for (const ik of internalKeys) assert.doesNotMatch(svelteHost, new RegExp(`\\b${ik}\\b`));
}

describe('Task F2 — typed public props on controller hosts (R52)', () => {
  it('emits typed host props restricted to publicKeys for DatePicker, InputDropdown, Checkbox with Button leaf parity', async () => {
    const buttonRes = await compileMitosis({ componentName: 'Button', source: readComp('Button'), targets: ['vue3', 'vue2', 'angular', 'svelte'], normalize: true });
    assert.equal(buttonRes.success, true);
    for (const art of buttonRes.artifacts) assert.match(art.code, /export interface ButtonProps\b/);
    const names = ['DatePicker', 'InputDropdown', 'Checkbox', 'TimePicker'];
    const compiled = await Promise.all(names.map((name) => compileMitosis({ componentName: name, source: readComp(name), targets: ['vue3', 'vue2', 'angular', 'svelte'], normalize: true })));
    for (const [index, name] of names.entries()) {
      const source = readComp(name);
      const res = compiled[index];
      assert.equal(res.success, true, `${name}: ${JSON.stringify(res.errors)}`);
      assertTypedHostComponent(name, res, extractPropsInterfaceInfo(source));
    }
  });

  it('type-checks Vue 3 and Vue 2 DatePicker consumers with vue-tsc --noEmit and plain tsc: valid mode passes, invalid mode/disabled fail', async () => {
    const res = await compileMitosis({ componentName: 'DatePicker', source: readComp('DatePicker'), targets: ['vue3', 'vue2'], normalize: true });
    assert.equal(res.success, true);
    const consumerTs = `import { h } from 'vue';\nimport DatePicker, { type DatePickerProps, type DatePickerFormatArg } from './DatePicker.vue';\nconst fmt = (d: DatePickerFormatArg) => d.formatted;\nconst p: DatePickerProps = { mode: 'range', hint: fmt };\nh(DatePicker, p);\nh(DatePicker, { mode: 'range' });\n// @ts-expect-error invalid mode literal\nh(DatePicker, { mode: 'week' });\n// @ts-expect-error invalid boolean prop\nh(DatePicker, { disabled: 'yes' });\n`;
    const consumerVue = `<template>\n  <div>\n    <DatePicker mode="range" :disabled="false" />\n    <!-- @vue-expect-error invalid mode -->\n    <DatePicker mode="week" />\n    <!-- @vue-expect-error invalid disabled -->\n    <DatePicker :disabled="'yes'" />\n  </div>\n</template>\n<script setup lang="ts">\nimport DatePicker from './DatePicker.vue';\n</script>\n`;
    for (const target of ['vue3', 'vue2']) {
      const host = res.artifacts.find((a) => a.target === target && a.fileName === 'DatePicker.vue').code;
      const view = res.artifacts.find((a) => a.target === target && a.fileName === 'DatePickerView.vue').code;
      runVueTscConsumer(target, host, view, consumerTs, consumerVue);
      assert.deepEqual(typecheckVueWithPlainTsc(host, consumerTs.replace('./DatePicker.vue', './DatePicker')), []);
    }
  });

  it('type-checks Svelte DatePicker consumer with svelte-check: mode="range" passes and mode="week" / disabled="yes" fail', async () => {
    const res = await compileMitosis({ componentName: 'DatePicker', source: readComp('DatePicker'), targets: ['svelte'], normalize: true });
    assert.equal(res.success, true);
    const host = res.artifacts.find((a) => a.fileName === 'DatePicker.svelte').code;
    const view = res.artifacts.find((a) => a.fileName === 'DatePickerView.svelte').code;
    assert.match(view, /onInputChange\(e\.currentTarget\.value\)/);
    assert.doesNotMatch(view, /e\.target\['value'\]/);
    const okOut = runSvelteCheckConsumer(host, view, `<script lang="ts">\n  import DatePicker, { type DatePickerProps, type DatePickerFormatArg } from './DatePicker.svelte';\n  const fmt = (d: DatePickerFormatArg) => d.formatted;\n  const p: DatePickerProps = { mode: 'range', hint: fmt };\n</script>\n<DatePicker mode="range" disabled={false} {...p} />`);
    assert.match(okOut, /(svelte-check found 0 errors|COMPLETED \d+ FILES 0 ERRORS )/);
    assert.throws(
      () => runSvelteCheckConsumer(host, view, `<script lang="ts">import DatePicker from './DatePicker.svelte';</script><DatePicker mode="week" disabled="yes" />`),
      (err) => /week/.test(err.stdout || '') && /boolean/.test(err.stdout || '')
    );
  });

  it('type-checks Angular DatePicker host under ngc strictTemplates: [mode]="\'range\'" passes and [mode]="\'week\'" fails', async () => {
    const res = await compileMitosis({ componentName: 'DatePicker', source: readComp('DatePicker'), targets: ['angular'], normalize: true });
    assert.equal(res.success, true);
    const host = res.artifacts.find((a) => a.fileName === 'DatePicker.ts').code;
    const view = res.artifacts.find((a) => a.fileName === 'DatePickerView.ts').code;
    assert.deepEqual(await typecheckAngularConsumer(host, view, `[mode]="'range'"`), []);
    const badDiags = await typecheckAngularConsumer(host, view, `[mode]="'week'"`);
    assert.ok(badDiags.some((m) => m.includes('"week"')), `expected ngc error for [mode]="'week'", got ${JSON.stringify(badDiags)}`);
  });

  it('proves unset boolean prop (open) reaches controller as undefined (uncontrolled), not false, in Vue 3 and Vue 2 runtime', async () => {
    const res = await compileMitosis({ componentName: 'DatePicker', source: readComp('DatePicker'), targets: ['vue3', 'vue2'], normalize: true });
    assert.equal(res.success, true);
    const dir = mkdtempSync(join(tmpdir(), 'kd-f2-bool-'));
    try {
      const url = (f) => pathToFileURL(join(dir, f)).href;
      const realVue3Url = pathToFileURL(vue3Require.resolve('vue')).href;
      const realSsrUrl = pathToFileURL(createRequire(vue3Require.resolve('vue/package.json')).resolve('@vue/server-renderer')).href;
      globalThis.__kdRawOpenLog = [];
      writeFileSync(join(dir, 'utils.mjs'), `export * from '${CONTROLLER_JS}';\nimport { bindControllerProps as orig } from '${CONTROLLER_JS}';\nexport function bindControllerProps(raw, s, set, spec) { globalThis.__kdRawOpenLog.push(raw.open); return orig(raw, s, set, spec); }`);
      writeFileSync(join(dir, 'view.mjs'), `export default { name: 'kd-date-picker-view', render() { return null; } };`);

      const vue3HostCode = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'DatePicker.vue').code;
      assert.match(vue3HostCode, /open:\s*\{\s*type:\s*null as unknown as PropType<DatePickerProps\['open'\]>\s*\}/);
      writeFileSync(join(dir, 'host-vue3.mjs'), transpileTs(parseVue3(vue3HostCode).descriptor.script.content).replace("'./DatePickerView.vue'", `'${url('view.mjs')}'`).replace("'./utils'", `'${url('utils.mjs')}'`).replace("from 'vue'", `from '${realVue3Url}'`));
      const Vue3Host = (await import(url('host-vue3.mjs'))).default;
      const { createSSRApp, h } = await import(realVue3Url);
      const { renderToString } = await import(realSsrUrl);
      await renderToString(createSSRApp({ render: () => h(Vue3Host, { label: 'Uncontrolled' }) }));
      assert.deepEqual(globalThis.__kdRawOpenLog, [undefined], 'Vue 3 unset open must reach bindControllerProps as undefined, not false');

      const vue2HostCode = res.artifacts.find((a) => a.target === 'vue2' && a.fileName === 'DatePicker.vue').code;
      assert.match(vue2HostCode, /open:\s*\{\s*type:\s*null as unknown as PropType<DatePickerProps\['open'\]>\s*\}/);
      writeFileSync(join(dir, 'host-vue2.mjs'), transpileTs(parseVue2({ source: vue2HostCode, filename: 'DatePicker.vue' }).script.content).replace("'./DatePickerView.vue'", `'${url('view.mjs')}'`).replace("'./utils'", `'${url('utils.mjs')}'`));
      const Vue2Host = (await import(url('host-vue2.mjs'))).default;
      globalThis.__kdRawOpenLog = [];
      const vm = new (Vue2.extend(Vue2Host))({ propsData: { label: 'Uncontrolled' } });
      assert.equal(vm.$props.open, undefined);
      void vm.kdResolved;
      assert.deepEqual(globalThis.__kdRawOpenLog, [undefined], 'Vue 2 unset open must reach bindControllerProps as undefined, not false');
      vm.$destroy();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('EC-7: Vue 3 SSR renders identical deterministic auto-IDs across independent SSR requests (renderToString)', async () => {
    const res = await compileMitosis({ componentName: 'DatePicker', source: readComp('DatePicker'), targets: ['vue3'], normalize: true });
    assert.equal(res.success, true);
    const dir = mkdtempSync(join(tmpdir(), 'kd-ssr-id-'));
    try {
      const url = (f) => pathToFileURL(join(dir, f)).href;
      const realVue3Url = pathToFileURL(vue3Require.resolve('vue')).href;
      const realSsrUrl = pathToFileURL(createRequire(vue3Require.resolve('vue/package.json')).resolve('@vue/server-renderer')).href;
      const seenIds = [];
      globalThis.__kdSsrIdLog = seenIds;
      writeFileSync(join(dir, 'utils.mjs'), `export * from '${CONTROLLER_JS}';\nimport { bindControllerProps as orig } from '${CONTROLLER_JS}';\nexport function bindControllerProps(raw, s, set, spec) { globalThis.__kdSsrIdLog.push(raw.id); return orig(raw, s, set, spec); }`);
      writeFileSync(join(dir, 'view.mjs'), `export default { name: 'kd-date-picker-view', render() { return null; } };`);

      const vue3HostCode = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'DatePicker.vue').code;
      assert.doesNotMatch(vue3HostCode, /import\s*\{[^}]*\buseId\b[^}]*\}\s*from\s*['"]vue['"]/, 'Vue 3 host must not hard-import useId for vue ^3.3.0 compatibility');
      writeFileSync(join(dir, 'host-vue3.mjs'), transpileTs(parseVue3(vue3HostCode).descriptor.script.content).replace("'./DatePickerView.vue'", `'${url('view.mjs')}'`).replace("'./utils'", `'${url('utils.mjs')}'`).replaceAll("from 'vue'", `from '${realVue3Url}'`));
      const Vue3Host = (await import(url('host-vue3.mjs'))).default;
      const { createSSRApp, h } = await import(realVue3Url);
      const { renderToString } = await import(realSsrUrl);

      await renderToString(createSSRApp({ render: () => h('div', [h(Vue3Host, { label: 'A' }), h(Vue3Host, { label: 'B' })]) }));
      const req1 = seenIds.splice(0);
      await renderToString(createSSRApp({ render: () => h('div', [h(Vue3Host, { label: 'A' }), h(Vue3Host, { label: 'B' })]) }));
      const req2 = seenIds.splice(0);

      assert.equal(req1.length, 2);
      assert.notEqual(req1[0], req1[1], 'distinct instances in same SSR request must get distinct IDs');
      assert.deepEqual(req1, req2, 'independent Vue 3 SSR requests must produce identical deterministic IDs');
    } finally {
      delete globalThis.__kdSsrIdLog;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

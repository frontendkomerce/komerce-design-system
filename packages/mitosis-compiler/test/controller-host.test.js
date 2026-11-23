import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Vue from 'vue2';
import { parse } from 'vue2/compiler-sfc';
import { parse as parseVue3 } from '@vue/compiler-sfc';
import ts from 'typescript';
import * as svelte from 'svelte/compiler';
import { compileMitosis } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONTROLLER_JS = pathToFileURL(resolve(__dirname, '../dist/core-controller.js')).href;

const SOURCE = `import { useDefaultProps } from '@builder.io/mitosis';
import { cn, bindControllerProps } from './utils';

export interface TooltipProps {
  open?: boolean;
  text?: string;
  onOpenChange?: (open: boolean) => void;
}

export default function Tooltip(props: TooltipProps) {
  useDefaultProps<TooltipProps>({ open: false, text: '' });
  return (
    <div class={cn('inline-flex')}>
      <button type="button" aria-expanded={props.open} onClick={() => props.onOpenChange && props.onOpenChange(!props.open)}>
        {props.text}
      </button>
    </div>
  );
}
`;

async function compileTarget(target) {
  const res = await compileMitosis({ componentName: 'Tooltip', source: SOURCE, targets: [target], checks: { lint: false, types: false } });
  assert.equal(res.success, true, JSON.stringify(res.errors));
  return res.artifacts;
}
const compileVue2 = () => compileTarget('vue2');

const VUE3_STUB = `export const defineComponent = (o) => o;
export const shallowRef = (value) => ({ value });
export const h = (type, props, slots) => ({ type, props, slots });
export const onBeforeUnmount = () => {};`;

async function loadHost(hostCode, viewFile, script = (code) => parse({ source: code, filename: 'Tooltip.vue' }).script.content) {
  const dir = mkdtempSync(join(tmpdir(), 'kd-host-'));
  const url = (name) => pathToFileURL(join(dir, name)).href;
  writeFileSync(join(dir, 'view.mjs'), `export default { name: 'kd-tooltip-view', render(h) { return h('div'); } };`);
  writeFileSync(join(dir, 'vue.mjs'), VUE3_STUB);
  const code = script(hostCode)
    .replace(`'./${viewFile}'`, `'${url('view.mjs')}'`)
    .replace("'./utils'", `'${CONTROLLER_JS}'`)
    .replace("from 'vue'", `from '${url('vue.mjs')}'`);
  writeFileSync(join(dir, 'host.mjs'), code);
  return (await import(url('host.mjs'))).default;
}

const vue3Script = (code) =>
  ts.transpileModule(parseVue3(code).descriptor.script.content, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;

describe('controller host (vue2)', () => {
  it('splits a controller-backed component into a View and a public host', async () => {
    const artifacts = await compileVue2();
    assert.deepEqual(artifacts.map((a) => a.fileName).sort(), ['Tooltip.vue', 'TooltipView.vue']);
    const view = artifacts.find((a) => a.fileName === 'TooltipView.vue');
    const host = artifacts.find((a) => a.fileName === 'Tooltip.vue');
    assert.match(view.code, /name: "kd-tooltip-view"/);
    assert.match(host.code, /name: "kd-tooltip"/);
    assert.match(host.code, /"open","text","onOpenChange"/);
  });

  it('forwards normal slots so views that check $slots.default still render children', async () => {
    const host = (await compileVue2()).find((a) => a.fileName === 'Tooltip.vue');
    const Host = await loadHost(host.code, 'TooltipView.vue');
    const vm = new (Vue.extend(Host))({ propsData: {} });
    const text = { text: 'I agree' };
    const named = { text: 'icon', data: { slot: 'leftIcon' } };
    vm.$slots = { default: [text], leftIcon: [named] };
    let call = null;
    vm.$options.render.call(vm, (...args) => { call = args; return null; });
    assert.ok(Array.isArray(call[2]), 'host must pass slot vnodes as children');
    assert.deepEqual(call[2], [text, named]);
    vm.$destroy();
  });

  it('keeps open state internally when the consumer passes no open prop', async () => {
    const host = (await compileVue2()).find((a) => a.fileName === 'Tooltip.vue');
    const Host = await loadHost(host.code, 'TooltipView.vue');
    const calls = [];
    const vm = new (Vue.extend(Host))({ propsData: { onOpenChange: (open) => calls.push(open) } });
    assert.notEqual(vm.kdResolved.open, true);
    vm.kdResolved.onOpenChange(true);
    await Vue.nextTick();
    assert.equal(vm.kdResolved.open, true);
    assert.deepEqual(calls, [true]);
    vm.kdResolved.onOpenChange(false);
    await Vue.nextTick();
    assert.equal(vm.kdResolved.open, false);
    vm.$destroy();
  });

  it('leaves components without bindControllerProps as a single artifact', async () => {
    const plain = SOURCE.replace(', bindControllerProps', '');
    const res = await compileMitosis({ componentName: 'Tooltip', source: plain, targets: ['vue2'], checks: { lint: false, types: false } });
    assert.deepEqual(res.artifacts.map((a) => a.fileName), ['Tooltip.vue']);
  });
});

describe('controller host (vue3)', () => {
  it('renders the View with internal open state when uncontrolled', async () => {
    const artifacts = await compileTarget('vue3');
    assert.deepEqual(artifacts.map((a) => a.fileName).sort(), ['Tooltip.vue', 'TooltipView.vue']);
    const Host = await loadHost(artifacts.find((a) => a.fileName === 'Tooltip.vue').code, 'TooltipView.vue', vue3Script);
    const calls = [];
    const render = Host.setup({ open: undefined, text: 'Hi', onOpenChange: (open) => calls.push(open) }, { attrs: { id: 't' }, slots: {} });
    const first = render();
    assert.equal(first.props.id, 't');
    assert.equal(first.props.text, 'Hi');
    assert.notEqual(first.props.open, true);
    first.props.onOpenChange(true);
    assert.equal(render().props.open, true);
    assert.deepEqual(calls, [true]);
  });
});

async function compileSvelteSsr(code, file) {
  const pre = await svelte.preprocess(code, {
    script: ({ content }) => ({ code: ts.transpileModule(content, { compilerOptions: { target: ts.ScriptTarget.ESNext, verbatimModuleSyntax: true } }).outputText }),
  });
  return svelte.compile(pre.code, { generate: 'ssr', format: 'esm', filename: file }).js.code;
}

describe('controller host (svelte)', () => {
  it('passes resolved props and the default slot to the View', async () => {
    const artifacts = await compileTarget('svelte');
    assert.deepEqual(artifacts.map((a) => a.fileName).sort(), ['Tooltip.svelte', 'TooltipView.svelte']);
    const dir = mkdtempSync(join(__dirname, '.tmp-svelte-'));
    try {
      const viewStub = `<script>export let open = undefined; export let text = ''; export let onOpenChange = undefined;
globalThis.__kdViewProps = { open, text, onOpenChange };</script><span>{text}</span><slot />`;
      writeFileSync(join(dir, 'view.mjs'), await compileSvelteSsr(viewStub, 'TooltipView.svelte'));
      const hostJs = (await compileSvelteSsr(artifacts.find((a) => a.fileName === 'Tooltip.svelte').code, 'Tooltip.svelte'))
        .replace("'./TooltipView.svelte'", `'${pathToFileURL(join(dir, 'view.mjs')).href}'`)
        .replace("'./utils'", `'${CONTROLLER_JS}'`);
      writeFileSync(join(dir, 'host.mjs'), hostJs);
      const Host = (await import(pathToFileURL(join(dir, 'host.mjs')).href)).default;
      const calls = [];
      const { html } = Host.render({ text: 'Hi', onOpenChange: (open) => calls.push(open) });
      assert.match(html, /<span>Hi<\/span>/);
      assert.equal(globalThis.__kdViewProps.text, 'Hi');
      assert.notEqual(globalThis.__kdViewProps.open, true);
      globalThis.__kdViewProps.onOpenChange(true);
      assert.deepEqual(calls, [true]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});


describe('controller host (angular)', () => {
  it('wraps the renamed View with every input, output and projection', async () => {
    const artifacts = await compileTarget('angular');
    assert.deepEqual(artifacts.map((a) => a.fileName).sort(), ['Tooltip.ts', 'TooltipView.ts']);
    const view = artifacts.find((a) => a.fileName === 'TooltipView.ts').code;
    const host = artifacts.find((a) => a.fileName === 'Tooltip.ts').code;
    assert.match(view, /selector: "kd-tooltip-view"/);
    assert.match(view, /export class TooltipViewModule/);
    assert.match(host, /selector: "kd-tooltip(, tooltip)?"/);
    assert.match(host, /<kd-tooltip-view [^>]*\[open\]="r\.open"/);
    assert.match(host, /\(onOpenChange\)="r\.onOpenChange && r\.onOpenChange\(\$event\)"/);
    assert.match(host, /export class TooltipModule/);
    assert.match(host, /this\.cdr\.markForCheck\(\)/);
    const withDefault = await compileMitosis({ componentName: 'Tooltip', source: SOURCE, targets: ['angular'], checks: { lint: false, types: false } });
    const viewCode = withDefault.artifacts.find((x) => x.fileName === 'TooltipView.ts').code;
    assert.match(viewCode, /@Input\(\{ transform: \(value: TooltipProps\["open"\]\) => value \?\? defaultProps\["open"\] \}\) open/, 'undefined from the host must fall back to the view default');
  });

  it('omits @internal props (also several on one line) from Vue 2, Vue 3, and Angular host public inputs while Angular template still binds them', async () => {
    const internalSource = SOURCE.replace(
      '  text?: string;',
      '  text?: string;\n  /** @internal */ internalFlag?: boolean; /** @internal */ onInternalStep?: (delta: number) => void;'
    ).replace('{props.text}', '{props.text}{props.internalFlag ? "!" : ""}');
    const res = await compileMitosis({
      componentName: 'Tooltip',
      source: internalSource,
      targets: ['vue2', 'vue3', 'angular'],
      checks: { lint: false, types: false },
    });
    assert.equal(res.success, true, JSON.stringify(res.errors));
    const vue2Host = res.artifacts.find((a) => a.target === 'vue2' && a.fileName === 'Tooltip.vue').code;
    const vue3Host = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'Tooltip.vue').code;
    const ngHost = res.artifacts.find((a) => a.target === 'angular' && a.fileName === 'Tooltip.ts').code;

    assert.match(vue2Host, /props:\s*\["open","text","onOpenChange"\]/);
    assert.doesNotMatch(vue2Host, /internalFlag|onInternalStep/);
    assert.match(vue3Host, /props:\s*\["open","text","onOpenChange"\]/);
    assert.doesNotMatch(vue3Host, /internalFlag|onInternalStep/);
    assert.doesNotMatch(ngHost, /@Input\(\)\s+internalFlag\b/);
    assert.doesNotMatch(ngHost, /@Output\(\)\s+onInternalStep\b/);
    assert.match(ngHost, /\[internalFlag\]="r\.internalFlag"/);
  });
});

describe('DatePicker public surface', () => {
  it('keeps every @internal DatePicker prop out of the Vue 2 host props', async () => {
    const { readFileSync } = await import('node:fs');
    const { extractPropsInterfaceInfo } = await import('../dist/index.js');
    const source = readFileSync(resolve(__dirname, '../../../src/components/DatePicker.lite.tsx'), 'utf8');
    const iface = source.slice(source.indexOf('export interface DatePickerProps'));
    const tagged = [...iface.slice(0, iface.indexOf('\n}')).matchAll(/\/\*\* @internal \*\/\s*([A-Za-z]+)\?/g)].map((m) => m[1]);
    assert.ok(tagged.length > 10);
    const info = extractPropsInterfaceInfo(source);
    assert.deepEqual(tagged.filter((k) => info.publicKeys.includes(k)), []);
    assert.ok(info.publicKeys.includes('value') && info.publicKeys.includes('onValueChange'));
  });
});

describe('controller spec convention', () => {
  it('exports a <camelName>Controller spec for every controller-backed component', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    const lib = await import('../dist/index.js');
    const dir = resolve(__dirname, '../../../src/components');
    const backed = readdirSync(dir)
      .filter((f) => f.endsWith('.lite.tsx'))
      .filter((f) => lib.needsControllerHost(readFileSync(join(dir, f), 'utf8')))
      .map((f) => f.replace('.lite.tsx', ''));
    assert.ok(backed.length >= 20, `expected the controller components, got ${backed.length}`);
    for (const name of backed) {
      const spec = lib[lib.controllerSpecName(name)];
      assert.ok(spec && Array.isArray(spec.keys) && typeof spec.handlers === 'function', `${name} needs export ${lib.controllerSpecName(name)}`);
    }
  });
});

describe('0d parity: keyboard, focus trap and auto id on vue2/svelte/angular', () => {
  const read = async (name) => (await import('node:fs')).readFileSync(resolve(__dirname, `../../../src/components/${name}.lite.tsx`), 'utf8');
  const views = async (name) => {
    const res = await compileMitosis({ componentName: name, source: await read(name), targets: ['vue2', 'svelte', 'angular'], checks: { lint: false, types: false } });
    assert.equal(res.success, true, JSON.stringify(res.errors).slice(0, 400));
    return Object.fromEntries(res.artifacts.filter((a) => /View\./.test(a.fileName)).map((a) => [a.target, a.code]));
  };

  it('wires dropdown keyboard navigation on the InputDropdown root', async () => {
    const v = await views('InputDropdown');
    assert.match(v.vue2, /ref="__rootRef" @keydown="__onDropdownKeyDown"/);
    assert.match(v.vue2, /handleDropdownKeyDown\(event as any, \(this as any\)\.\$refs\?\.__rootRef/);
    assert.match(v.svelte, /on:keydown=\{\(event\) => handleDropdownKeyDown\(event, __rootRef, Boolean\(open\), onOpenChange\)\}/);
    assert.match(v.angular, /\(keydown\)="__onDropdownKeyDown\(\$event\)"/);
    assert.match(v.angular, /this\.onOpenChange\.emit\(open\)/);
  });

  it('traps focus inside the open AlertDialog', async () => {
    const v = await views('AlertDialog');
    assert.match(v.vue2, /ref="__dialogRef"\s+role="alertdialog"/);
    assert.match(v.vue2, /createFocusTrap\(el\)/);
    assert.match(v.svelte, /bind:this=\{__dialogRef\}\s+role="alertdialog"/);
    assert.match(v.svelte, /afterUpdate\(/);
    assert.match(v.angular, /implements [^{]*AfterViewChecked, OnDestroy/);
    assert.match(v.angular, /querySelector<HTMLElement>\('\[role="alertdialog"\]'\)/);
  });

  it('opens a modal layer (portal on vue2/svelte/angular, inert + scroll lock everywhere) for non-inline AlertDialog', async () => {
    const res = await compileMitosis({ componentName: 'AlertDialog', source: await read('AlertDialog'), targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'], checks: { lint: false, types: false } });
    const code = Object.fromEntries(res.artifacts.filter((a) => a.fileName.startsWith('AlertDialog') && (a.target === 'react' || /View\./.test(a.fileName))).map((a) => [a.target, a.code]));
    assert.match(code.react, /props\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: false \}\)/);
    assert.match(code.vue3, /props\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: false \}\)/);
    assert.match(code.vue2, /\(this as any\)\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: true \}\)/);
    assert.match(code.svelte, /inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: true \}\)/);
    assert.match(code.angular, /this\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: true \}\)/);
    for (const t of ['vue2', 'svelte', 'angular']) assert.match(code[t], /data-modal-layer/, `${t} view keeps the layer marker`);
  });

  it('positions dropdown, date and time popups with attachFloating on every target', async () => {
    for (const name of ['InputDropdown', 'DatePicker', 'TimePicker']) {
      const res = await compileMitosis({ componentName: name, source: await read(name), targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'], checks: { lint: false, types: false } });
      for (const art of res.artifacts.filter((a) => a.target === 'react' || /View\./.test(a.fileName))) {
        assert.match(art.code, /attachFloating\(/, `${name} ${art.target} must attach floating positioning`);
        assert.match(art.code, /data-floating/, `${name} ${art.target} keeps the floating markers`);
      }
    }
  });

  it('gives each Vue 2 host instance its own id when none is passed', async () => {
    const host = (await compileVue2()).find((a) => a.fileName === 'Tooltip.vue');
    assert.doesNotMatch(host.code, /raw\.id/, 'fixture without an id prop gets no auto id');
    const res = await compileMitosis({ componentName: 'Tooltip', source: SOURCE.replace('  open?: boolean;', '  id?: string;\n  open?: boolean;'), targets: ['vue2'], checks: { lint: false, types: false } });
    const Host = await loadHost(res.artifacts.find((a) => a.fileName === 'Tooltip.vue').code, 'TooltipView.vue');
    const a = new (Vue.extend(Host))({ propsData: {} });
    const b = new (Vue.extend(Host))({ propsData: {} });
    const c = new (Vue.extend(Host))({ propsData: { id: 'mine' } });
    assert.match(a.kdResolved.id, /^kd-tooltip-\d+$/);
    assert.notEqual(a.kdResolved.id, b.kdResolved.id);
    assert.equal(c.kdResolved.id, 'mine');
    [a, b, c].forEach((vm) => vm.$destroy());
  });
});

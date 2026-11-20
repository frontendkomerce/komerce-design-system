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
export const h = (type, props, slots) => ({ type, props, slots });`;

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

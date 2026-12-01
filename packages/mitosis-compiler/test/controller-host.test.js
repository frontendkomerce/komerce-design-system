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
const CONTROLLER_JS = pathToFileURL(resolve(__dirname, '../dist/utils-headless.js')).href;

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

const transpileTs = (code) =>
  ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;

async function loadHost(hostCode, viewFile, script = (code) => transpileTs(parse({ source: code, filename: 'Tooltip.vue' }).script.content)) {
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

const vue3Script = (code) => transpileTs(parseVue3(code).descriptor.script.content);

describe('controller host (vue2)', () => {
  it('splits a controller-backed component into a View and a public host', async () => {
    const artifacts = await compileVue2();
    assert.deepEqual(artifacts.map((a) => a.fileName).sort(), ['Tooltip.vue', 'TooltipView.vue']);
    const view = artifacts.find((a) => a.fileName === 'TooltipView.vue');
    const host = artifacts.find((a) => a.fileName === 'Tooltip.vue');
    assert.match(view.code, /name: "kd-tooltip-view"/);
    assert.match(host.code, /name: "kd-tooltip"/);
    for (const k of ['open', 'text', 'onOpenChange']) {
      assert.match(host.code, new RegExp(`${k}:\\s*\\{\\s*type:\\s*null as unknown as PropType<TooltipProps\\['${k}'\\]>\\s*\\}`));
    }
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
    assert.doesNotMatch(viewCode, /@Input\([^)]*transform\s*:/, 'Angular View must not emit Angular 16.1+ @Input({ transform })');
    assert.match(viewCode, /@Input\(\)\s+set\s+open\(value:\s*TooltipProps\["open"\]\)/, 'undefined from the host must fall back to the view default via setter/getter');
  });

  it('S4a: compiled Angular Views for DatePicker, InputDropdown, Checkbox, Toast contain no transform: in @Input and apply default fallback on undefined', async () => {
    const { readFileSync } = await import('node:fs');
    const lib = await import('../dist/index.js');
    const noopDec = () => () => {};
    class MockEmitter { emit() {} }
    const cases = [
      {
        name: 'DatePicker',
        checks: [
          { prop: 'mode', defaultVal: 'single', customVal: 'range' },
          { prop: 'placeholder', defaultVal: 'Select a date', customVal: 'Pick date' },
          { prop: 'showLabel', defaultVal: true, customVal: false },
        ],
      },
      {
        name: 'InputDropdown',
        checks: [
          { prop: 'placeholder', defaultVal: 'Select option', customVal: 'Choose one' },
          { prop: 'showLabel', defaultVal: true, customVal: false },
        ],
      },
      {
        name: 'Checkbox',
        checks: [
          { prop: 'size', defaultVal: 'medium', customVal: 'small' },
          { prop: 'checked', defaultVal: false, customVal: true },
        ],
      },
      {
        name: 'Toast',
        checks: [
          { prop: 'type', defaultVal: 'default', customVal: 'success' },
          { prop: 'actionText', defaultVal: 'Undo', customVal: 'Retry' },
        ],
      },
    ];

    for (const { name, checks } of cases) {
      const source = readFileSync(resolve(__dirname, `../../../src/components/${name}.lite.tsx`), 'utf8');
      const res = await compileMitosis({ componentName: name, source, targets: ['angular'], normalize: true, checks: { lint: false, types: false } });
      assert.equal(res.success, true, `${name}: ${JSON.stringify(res.errors)}`);
      const viewCode = res.artifacts.find((a) => a.fileName === `${name}View.ts`).code;
      assert.doesNotMatch(viewCode, /@Input\([^)]*transform\s*:/, `${name}View.ts must not contain transform: in @Input(...)`);

      const stripped = viewCode
        .replace(/import\s+[\s\S]*?from\s+["'][^"']+["'];\s*/g, '')
        .replace(/@NgModule\([\s\S]*$/, '');
      const viewJs = ts.transpileModule(stripped, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true },
      }).outputText;
      const scope = {
        ...lib,
        Component: noopDec,
        Directive: noopDec,
        ContentChild: noopDec,
        ElementRef: class {},
        Input: noopDec,
        Output: noopDec,
        Optional: noopDec,
        EventEmitter: MockEmitter,
      };
      const names = Object.keys(scope).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k));
      const viewExp = {};
      new Function('exports', ...names, viewJs)(viewExp, ...names.map((k) => scope[k]));
      const ViewCls = viewExp.default;
      const inst = new ViewCls();

      for (const { prop, defaultVal, customVal } of checks) {
        assert.strictEqual(inst[prop], defaultVal, `${name}View.${prop} initial value must equal defaultProps["${prop}"]`);
        inst[prop] = customVal;
        assert.strictEqual(inst[prop], customVal, `${name}View.${prop} explicit value must win`);
        inst[prop] = undefined;
        assert.strictEqual(inst[prop], defaultVal, `${name}View.${prop} set to undefined must fall back to defaultProps["${prop}"]`);
      }
    }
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

    assert.match(vue2Host, /open:\s*\{\s*type:\s*null as unknown as PropType<TooltipProps\['open'\]>\s*\}/);
    assert.doesNotMatch(vue2Host, /internalFlag|onInternalStep/);
    assert.match(vue3Host, /open:\s*\{\s*type:\s*null as unknown as PropType<TooltipProps\['open'\]>\s*\}/);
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

  it('traps focus inside the open Dialog', async () => {
    const v = await views('Dialog');
    assert.match(v.vue2, /ref="__dialogRef"\s+aria-modal="true"/);
    assert.match(v.vue2, /createFocusTrap\(el\)/);
    assert.match(v.svelte, /bind:this=\{__dialogRef\}\s+aria-modal="true"/);
    assert.match(v.svelte, /afterUpdate\(/);
    assert.match(v.angular, /implements [^{]*AfterViewChecked, OnDestroy/);
    assert.match(v.angular, /querySelector<HTMLElement>\('\[aria-modal="true"\]'\)/);
  });

  it('opens a modal layer (portal on vue2/svelte/angular, inert + scroll lock everywhere) for non-inline Dialog', async () => {
    const res = await compileMitosis({ componentName: 'Dialog', source: await read('Dialog'), targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'], checks: { lint: false, types: false } });
    const code = Object.fromEntries(res.artifacts.filter((a) => a.fileName.startsWith('Dialog') && (a.target === 'react' || /View\./.test(a.fileName))).map((a) => [a.target, a.code]));
    assert.match(code.react, /props\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: false, lockScroll: props\.lockScroll !== false \}\)/);
    assert.match(code.vue3, /props\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: false, lockScroll: props\.lockScroll !== false \}\)/);
    assert.match(code.vue2, /\(this as any\)\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: true, lockScroll: \(this as any\)\.lockScroll !== false \}\)/);
    assert.match(code.svelte, /inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: true, lockScroll: lockScroll !== false \}\)/);
    assert.match(code.angular, /this\.inline \? \(\) => \{\} : openModalLayer\([\s\S]*?\{ portal: true, lockScroll: this\.lockScroll !== false \}\)/);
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

  it('R46: Vue 2 controller host maps $listeners (@value-change, @valueChange, @on-value-change) and :on-value-change prop, firing each once', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(resolve(__dirname, '../../../src/components/InputText.lite.tsx'), 'utf8');
    const res = await compileMitosis({ componentName: 'InputText', source, targets: ['vue2'], normalize: true, checks: { lint: false, types: false } });
    const hostArt = res.artifacts.find((a) => a.fileName === 'InputText.vue');
    const Host = await loadHost(hostArt.code, 'InputTextView.vue');

    const log = [];
    const vm = new (Vue.extend(Host))({
      propsData: {
        value: 'init',
        onValueChange: (v) => log.push(['prop:onValueChange', v]),
      },
      _parentListeners: {
        'value-change': (v) => log.push(['on:value-change', v]),
        valueChange: (v) => log.push(['on:valueChange', v]),
        'on-value-change': (v) => log.push(['on:on-value-change', v]),
        blur: (e) => log.push(['on:blur', e]),
      },
    });
    let renderedData = null;
    vm.$options.render.call(vm, (_view, data) => {
      renderedData = data;
      return null;
    });
    assert.ok(renderedData && renderedData.props, 'expected Vue 2 host render(h) to pass resolved props to View');
    renderedData.props.onValueChange('next-val');
    renderedData.props.onBlur('blur-ev');
    assert.deepEqual(log, [
      ['prop:onValueChange', 'next-val'],
      ['on:value-change', 'next-val'],
      ['on:valueChange', 'next-val'],
      ['on:on-value-change', 'next-val'],
      ['on:blur', 'blur-ev'],
    ]);
    vm.$destroy();
  });

  it('R37: Angular and Vue 2 non-inline Dialog keeps portal and focus trap across repeated checks and preserves initial focus when portaling', async () => {
    const v = await views('Dialog');
    const noopDec = () => () => {};
    class MockEmitter { emit() {} }
    const ngCode = v.angular
      .replace(/import\s+[\s\S]*?from\s+["'][^"']+["'];\s*/g, '')
      .replace(/@NgModule\([\s\S]*$/, '');
    const ngJs = ts.transpileModule(ngCode, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true },
    }).outputText;

    function createPortalDom() {
      const doc = { activeElement: null, body: null };
      const triggerBtn = { name: 'trigger', focus() { doc.activeElement = this; } };
      doc.activeElement = triggerBtn;
      const closeBtn = {
        name: 'closeBtn',
        focus() { doc.activeElement = this; },
        hasAttribute: () => false,
        getAttribute: () => null,
      };
      const dialogEl = {
        isConnected: true,
        ownerDocument: doc,
        closest: (sel) => (sel === '[data-modal-layer]' ? layerEl : null),
        querySelectorAll: () => [closeBtn],
        querySelector: () => null,
        getAttribute: () => null,
        setAttribute() {},
        removeAttribute() {},
        contains: (n) => n === closeBtn || n === dialogEl,
        addEventListener() {},
        removeEventListener() {},
      };
      const layerEl = {
        ownerDocument: doc,
        parentNode: null,
        contains: (n) => n === dialogEl || n === closeBtn,
      };
      const hostEl = {
        children: [layerEl],
        insertBefore(node) {
          node.parentNode = this;
          if (!this.children.includes(node)) this.children.push(node);
        },
        querySelector(sel) {
          return sel === '[aria-modal="true"]' && this.children.includes(layerEl) ? dialogEl : null;
        },
      };
      layerEl.parentNode = hostEl;
      doc.body = {
        children: [hostEl],
        appendChild(node) {
          if (node.parentNode && node.parentNode.children) {
            node.parentNode.children = node.parentNode.children.filter((c) => c !== node);
          }
          // Browser DOM move blurs any focused descendant when reparenting to body
          if (node.contains && node.contains(doc.activeElement)) {
            doc.activeElement = doc.body;
          }
          node.parentNode = doc.body;
          this.children.push(node);
        },
      };
      return { doc, triggerBtn, closeBtn, dialogEl, layerEl, hostEl };
    }

    const dom = createPortalDom();
    const prevDoc = globalThis.document;
    globalThis.document = dom.doc;
    try {
      let trapCalls = 0;
      let layerCalls = 0;
      let trapTearDowns = 0;
      let layerTearDowns = 0;
      const { createFocusTrap: realCreateFocusTrap } = await import('../dist/index.js');
      const spyCreateFocusTrap = (el) => {
        trapCalls++;
        const stop = realCreateFocusTrap(el);
        return () => { trapTearDowns++; stop(); };
      };
      const spyOpenModalLayer = (layer, opts) => {
        layerCalls++;
        if (opts?.portal && layer && layer.parentNode === dom.hostEl) {
          dom.doc.body.appendChild(layer);
        }
        return () => {
          layerTearDowns++;
          if (layer && layer.parentNode === dom.doc.body) {
            dom.hostEl.insertBefore(layer);
          }
        };
      };

      const exportsObj = {};
      new Function(
        'exports', 'Component', 'Directive', 'ContentChild', 'Input', 'Output', 'EventEmitter', 'ElementRef', 'inject',
        'cn', 'createDialogState', 'getDialogSizeClass', 'markDialogSurfacePointerDown', 'handleDialogBackdropClick', 'handleDialogKeyDown', 'handleDialogSurfaceClick', 'bindControllerProps', 'createFocusTrap', 'openModalLayer', 'syncDialogAria',
        ngJs
      )(
        exportsObj, noopDec, noopDec, noopDec, noopDec, noopDec, MockEmitter, class {}, () => ({ nativeElement: dom.hostEl }),
        () => '', () => ({ titleId: 't', descriptionId: 'd' }), () => 'max-w-lg', () => {}, () => {}, () => {}, () => {}, (p) => p, spyCreateFocusTrap, spyOpenModalLayer, () => {}
      );
      const DialogViewCls = exportsObj.default;
      const inst = new DialogViewCls();
      inst.open = true;
      inst.inline = false;

      // Simulate 4 consecutive Angular change detection view checks while open
      inst.ngAfterViewChecked();
      inst.ngAfterViewChecked();
      inst.ngAfterViewChecked();
      inst.ngAfterViewChecked();

      assert.equal(layerCalls, 1, 'openModalLayer must be called once per open across repeated ngAfterViewChecked');
      assert.equal(trapCalls, 1, 'createFocusTrap must be called once per open across repeated ngAfterViewChecked');
      assert.equal(layerTearDowns, 0, 'modal layer must not tear down while still open');
      assert.equal(trapTearDowns, 0, 'focus trap must not tear down while still open');
      assert.equal(dom.doc.activeElement, dom.closeBtn, 'initial focus inside dialog must not be lost after portaling to body');

      // Closing releases trap and layer once and restores focus to trigger
      inst.open = false;
      inst.ngAfterViewChecked();
      assert.equal(layerTearDowns, 1);
      assert.equal(trapTearDowns, 1);
      assert.equal(dom.doc.activeElement, dom.triggerBtn);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('Review #3: Angular controller host keeps stable r, snapshot, and handler references across ngDoCheck when inputs do not change and avoids resetting floating positioning', async () => {
    const { bindControllerProps, createInstanceId, disposeController, datePickerController, registerClickOutside } = await import('../dist/index.js');
    const res = await compileMitosis({ componentName: 'DatePicker', source: await read('DatePicker'), targets: ['angular'], normalize: true, checks: { lint: false, types: false } });
    const hostCode = res.artifacts.find((a) => a.fileName === 'DatePicker.ts').code
      .replace(/import\s+[\s\S]*?from\s+["'][^"']+["'];\s*/g, '')
      .replace(/@NgModule\([\s\S]*$/, '');
    const viewCode = res.artifacts.find((a) => a.fileName === 'DatePickerView.ts').code
      .replace(/import\s+[\s\S]*?from\s+["'][^"']+["'];\s*/g, '')
      .replace(/@NgModule\([\s\S]*$/, '');
    const noopDec = () => () => {};
    class MockEmitter { emit() {} }
    const hostJs = ts.transpileModule(hostCode, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true } }).outputText;
    const viewJs = ts.transpileModule(viewCode, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true } }).outputText;
    const hostExp = {};
    const viewExp = {};
    new Function('exports', 'Component', 'Directive', 'ContentChild', 'ElementRef', 'Input', 'Output', 'EventEmitter', 'forwardRef', 'KD_FIELD_HOST', 'bindControllerProps', 'createInstanceId', 'disposeController', 'datePickerController', hostJs)(
      hostExp, noopDec, noopDec, noopDec, class {}, noopDec, noopDec, MockEmitter, (fn) => fn, {}, bindControllerProps, createInstanceId, disposeController, datePickerController
    );
    let floatingCalls = 0;
    const attachFloatingSpy = () => { floatingCalls++; return () => {}; };
    // Scope = every library export (so new helpers need no test edit) + Angular decorator stubs.
    const lib = await import('../dist/index.js');
    const scope = { ...lib, attachFloating: attachFloatingSpy, Component: noopDec, Directive: noopDec, ContentChild: noopDec, ElementRef: class {}, Input: noopDec, Output: noopDec, Optional: noopDec, EventEmitter: MockEmitter };
    const names = Object.keys(scope).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k));
    new Function('exports', ...names, viewJs)(viewExp, ...names.map((k) => scope[k]));
    const Host = hostExp.default;
    const View = viewExp.default;
    const host = new Host({ markForCheck() {} });
    const view = new View({ nativeElement: { addEventListener() {}, removeEventListener() {} } });
    host.open = true;

    host.ngDoCheck();
    const firstR = host.r;
    const firstSnapshot = host.r.snapshot;
    const firstOnSelect = host.r.onSelect;
    view.open = host.r.open;
    view.disabled = host.r.disabled;
    view.ngAfterViewInit();
    assert.equal(floatingCalls, 1);

    for (let i = 0; i < 5; i++) {
      host.ngDoCheck();
      assert.strictEqual(host.r, firstR, 'host.r reference must remain stable when inputs do not change');
      assert.strictEqual(host.r.snapshot, firstSnapshot, 'host.r.snapshot must remain stable when inputs do not change');
      assert.strictEqual(host.r.onSelect, firstOnSelect, 'handler reference must remain stable across checks');
    }

    // Even when internal state updates while open (e.g. hover date), handler reference is stable and ngOnChanges does not reset floating
    host.r.onHoverDate({ year: 2026, month: 11, day: 18 });
    host.ngDoCheck();
    assert.strictEqual(host.r.onSelect, firstOnSelect, 'handler reference must stay stable across state updates');
    view.ngOnChanges();
    assert.equal(floatingCalls, 1, 'ngOnChanges while open must not tear down and re-attach floating positioning');
  });

  it('R41: two DatePickers without id get distinct panel.labelId values in React and Vue 3', async () => {
    const { readFileSync } = await import('node:fs');
    const dpSource = readFileSync(resolve(__dirname, '../../../src/components/DatePicker.lite.tsx'), 'utf8');
    const res = await compileMitosis({
      componentName: 'DatePicker',
      source: dpSource,
      targets: ['react', 'vue3'],
      checks: { lint: false, types: false, targets: false },
    });
    assert.equal(res.success, true, JSON.stringify(res.errors));

    const reactCode = res.artifacts.find((a) => a.target === 'react').code;
    assert.ok(
      reactCode.indexOf('const __autoId = React.useId()') < reactCode.indexOf('bindControllerProps('),
      'React adapter must call React.useId() before bindControllerProps'
    );

    const React = (await import('react')).default;
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { bindControllerProps, datePickerController } = await import('../dist/index.js');
    function SimReactDatePicker(rawProps) {
      const autoId = React.useId();
      const [ctrlState, setCtrlState] = React.useState({});
      const props = bindControllerProps(
        !rawProps.id || String(rawProps.id).trim() === '' ? { ...rawProps, id: autoId } : rawProps,
        ctrlState,
        setCtrlState,
        datePickerController
      );
      return React.createElement('span', { 'data-label-id': props.snapshot.panels[0].labelId });
    }
    const html = renderToStaticMarkup(
      React.createElement('div', null, React.createElement(SimReactDatePicker, { open: true }), React.createElement(SimReactDatePicker, { open: true }))
    );
    const reactLabelIds = [...html.matchAll(/data-label-id="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(reactLabelIds.length, 2);
    assert.notEqual(reactLabelIds[0], reactLabelIds[1], 'React DatePicker instances without id must have distinct panel.labelIds');

    const vue3HostCode = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'DatePicker.vue').code;
    const Host = await loadHost(vue3HostCode, 'DatePickerView.vue', vue3Script);
    const renderA = Host.setup({ id: undefined, open: true }, { attrs: {}, slots: {} });
    const renderB = Host.setup({ id: undefined, open: true }, { attrs: {}, slots: {} });
    const vnodeA = renderA();
    const vnodeB = renderB();
    assert.ok(vnodeA.props.snapshot?.panels?.[0]?.labelId, 'first Vue 3 DatePicker has panel.labelId');
    assert.ok(vnodeB.props.snapshot?.panels?.[0]?.labelId, 'second Vue 3 DatePicker has panel.labelId');
    assert.notEqual(
      vnodeA.props.snapshot.panels[0].labelId,
      vnodeB.props.snapshot.panels[0].labelId,
      'two Vue 3 DatePickers without id must produce distinct panel.labelId values'
    );
  });
});

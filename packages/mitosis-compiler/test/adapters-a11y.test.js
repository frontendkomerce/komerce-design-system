import { compileFunction } from 'node:vm';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compileMitosis,
  createFocusTrap,
  registerClickOutside,
  handleDropdownKeyDown,
  findTypeaheadMatch,
  handleListboxClick,
  handleGridKeyDown,
  handleOverlayEscape,
  handleTooltipFocus,
  handleTooltipBlur,
  bindControllerProps,
  inputDropdownController,
} from '../dist/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

function readComp(name) {
  return fs.readFileSync(path.join(ROOT, 'src/components', `${name}.lite.tsx`), 'utf8');
}

function createMockElement(attrs = {}) {
  const listeners = new Map();
  let focused = false;
  const el = {
    attrs,
    textContent: attrs.textContent ?? '',
    children: [],
    parent: null,
    focus() {
      focused = true;
      if (globalThis.document) globalThis.document.activeElement = el;
    },
    isFocused() {
      return focused;
    },
    contains(target) {
      if (!target) return false;
      if (target === el) return true;
      return el.children.some((c) => c.contains(target));
    },
    hasAttribute(name) {
      return name in el.attrs && el.attrs[name] !== false;
    },
    getAttribute(name) {
      return el.attrs[name] ?? null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(type, event) {
      for (const fn of listeners.get(type) ?? []) fn(event);
    },
    querySelectorAll(selector) {
      if (selector.includes('[role="option"]')) {
        return el.children.filter((c) => c.attrs.role === 'option' && c.attrs['aria-disabled'] !== 'true');
      }
      return el.children.filter((c) => !c.attrs.disabled && c.attrs['aria-hidden'] !== 'true');
    },
    querySelector(selector) {
      if (selector === '[data-floating-anchor]') return el.children.find((c) => 'data-floating-anchor' in c.attrs) ?? null;
      if (selector === '[role="listbox"]') return el.children.find((c) => c.attrs.role === 'listbox') ?? null;
      if (selector === '[aria-haspopup="listbox"]') return el.children.find((c) => c.attrs['aria-haspopup'] === 'listbox') ?? null;
      if (selector === '[aria-haspopup="dialog"]') return el.children.find((c) => c.attrs['aria-haspopup'] === 'dialog') ?? null;
      if (selector === '[role="combobox"]') return el.children.find((c) => c.attrs.role === 'combobox') ?? null;
      return null;
    },
  };
  return el;
}

describe('Phase 2: Compile-Time Adapters (useId, forwardRef, ...rest, Overlay A11y)', () => {
  it('injects React.useId() and Vue 3 useId() fallback for omitted/empty props.id', async () => {
    const names = ['InputText', 'InputDropdown', 'Dialog'];
    const compiled = await Promise.all(names.map((name) => compileMitosis({
      componentName: name,
      source: readComp(name),
      targets: ['react', 'vue3'],
      normalize: true,
    })));
    for (const [index, name] of names.entries()) {
      const res = compiled[index];
      assert.strictEqual(res.success, true);
      const reactCode = res.artifacts.find((a) => a.target === 'react').code;
      const vue3Code = res.artifacts.find((a) => a.target === 'vue3').code;

      assert.ok(reactCode.includes('const __autoId = React.useId();'), `${name} React missing React.useId()`);
      assert.ok(reactCode.includes('id: __autoId'), `${name} React still has static default id`);
      assert.ok(reactCode.includes("if (!props.id || String(props.id).trim() === '')"), `${name} React missing empty id fallback`);

      assert.ok(vue3Code.includes('__kdUseId'), `${name} Vue 3 missing feature-detected useId`);
      assert.ok(vue3Code.includes('createInstanceId'), `${name} Vue 3 missing createInstanceId fallback`);
      assert.ok(vue3Code.includes('__resolvedId'), `${name} Vue 3 missing __resolvedId`);
    }
  });

  it('wraps Button, InputText, InputTextArea in React.forwardRef with ...rest HTML attribute forwarding', async () => {
    const expected = [
      ['Button', 'HTMLButtonElement', 'ButtonHTMLAttributes<HTMLButtonElement>', '<button'],
      ['InputText', 'HTMLInputElement', 'InputHTMLAttributes<HTMLInputElement>', '<input'],
      ['InputTextArea', 'HTMLTextAreaElement', 'TextareaHTMLAttributes<HTMLTextAreaElement>', '<textarea'],
    ];
    const compiled = await Promise.all(expected.map(([name]) => compileMitosis({
      componentName: name,
      source: readComp(name),
      targets: ['react'],
      normalize: true,
    })));
    for (const [index, [name, elType, attrType, tag]] of expected.entries()) {
      const res = compiled[index];
      assert.strictEqual(res.success, true);
      const code = res.artifacts[0].code;
      assert.ok(code.includes(`extends Omit<React.${attrType},`), `${name} missing Omit<${attrType}>`);
      assert.ok(code.includes(`React.forwardRef<${elType}, ${name}Props>`), `${name} missing React.forwardRef`);
      assert.ok(code.includes(', ...rest } = props;'), `${name} missing ...rest destructuring`);
      assert.ok(code.includes(`${tag} ref={ref} {...rest}`), `${name} missing ref={ref} {...rest} on ${tag}`);
    }
  });

  it('wires Dialog with thin Portal/Teleport and controller effects in React & Vue 3', async () => {
    const res = await compileMitosis({
      componentName: 'Dialog',
      source: readComp('Dialog'),
      targets: ['react', 'vue3'],
      normalize: true,
    });
    const reactCode = res.artifacts.find((a) => a.target === 'react').code;
    const vue3View = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'DialogView.vue').code;
    const vue3Host = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'Dialog.vue').code;

    assert.ok(reactCode.includes('import { createPortal } from "react-dom";'));
    assert.ok(reactCode.includes('syncControllerEffects(__kdElRef.current'));
    assert.ok(reactCode.includes('ref={__kdElRef'));

    assert.ok(vue3View.includes('<Teleport to="body" :disabled="inline">'));
    assert.ok(vue3View.includes('defineExpose({ __kdEl })'));
    assert.ok(vue3Host.includes('syncControllerEffects('));
  });

  it('wires InputDropdown with controller effects and handleDropdownKeyDown in React & Vue 3', async () => {
    const res = await compileMitosis({
      componentName: 'InputDropdown',
      source: readComp('InputDropdown'),
      targets: ['react', 'vue3'],
      normalize: true,
    });
    const reactCode = res.artifacts.find((a) => a.target === 'react').code;
    const vue3View = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'InputDropdownView.vue').code;
    const vue3Host = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'InputDropdown.vue').code;

    assert.ok(reactCode.includes('syncControllerEffects(__kdElRef.current'));
    assert.ok(reactCode.includes('handleDropdownKeyDown('));
    assert.ok(reactCode.includes('ref={__kdElRef'));

    assert.ok(vue3Host.includes('syncControllerEffects('));
    assert.ok(vue3View.includes('handleDropdownKeyDown('));
  });

  it('wires controller effect lifecycle across all 5 targets for InputDropdown, DatePicker, and TimePicker', async () => {
    const sources = Object.fromEntries(
      ['InputDropdown', 'DatePicker', 'TimePicker'].map((n) => [n, readComp(n)])
    );
    const names = ['InputDropdown', 'DatePicker', 'TimePicker'];
    const compiled = await Promise.all(names.map((name) => compileMitosis({
      componentName: name,
      source: sources[name],
      siblingSources: sources,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true },
      normalize: true,
    })));
    for (const [index, name] of names.entries()) {
      const res = compiled[index];
      assert.strictEqual(res.success, true, `${name} failed: ${JSON.stringify(res.errors)}`);

      const reactCode = res.artifacts.find((a) => a.target === 'react').code;
      assert.ok(reactCode.includes('syncControllerEffects(__kdElRef.current'), `${name} React missing syncControllerEffects`);
      assert.ok(reactCode.includes('disposeController(__ctrlStateRef.current'), `${name} React missing disposeController`);

      const vue3Host = res.artifacts.find((a) => a.target === 'vue3' && !/View\./.test(a.fileName)).code;
      assert.ok(vue3Host.includes('syncControllerEffects('), `${name} Vue 3 missing syncControllerEffects`);
      assert.ok(vue3Host.includes('onBeforeUnmount(() => disposeController('), `${name} Vue 3 missing onBeforeUnmount`);

      const vue2Host = res.artifacts.find((a) => a.target === 'vue2' && !/View\./.test(a.fileName)).code;
      assert.ok(vue2Host.includes('syncControllerEffects(this.$el'), `${name} Vue 2 missing syncControllerEffects`);
      assert.ok(vue2Host.includes('beforeDestroy(this: any)'), `${name} Vue 2 missing beforeDestroy`);

      const svelteHost = res.artifacts.find((a) => a.target === 'svelte' && !/View\./.test(a.fileName)).code;
      const svelteView = res.artifacts.find((a) => a.target === 'svelte' && /View\./.test(a.fileName)).code;
      assert.ok(svelteHost.includes('syncControllerEffects(rootEl'), `${name} Svelte missing syncControllerEffects`);
      assert.ok(svelteHost.includes('onDestroy(() => disposeController('), `${name} Svelte missing onDestroy`);
      assert.ok(svelteView.includes('use:__kdElAction'), `${name} Svelte View missing use:__kdElAction`);

      const angularHost = res.artifacts.find((a) => a.target === 'angular' && !/View\./.test(a.fileName)).code;
      assert.ok(angularHost.includes('implements DoCheck, AfterViewChecked, OnDestroy'), `${name} Angular missing lifecycle interfaces`);
      assert.ok(angularHost.includes('syncControllerEffects(this.elRef?.nativeElement'), `${name} Angular missing syncControllerEffects`);
    }
  });
});

describe('core-a11y DOM helpers (createFocusTrap, registerClickOutside, handleDropdownKeyDown)', () => {
  it('createFocusTrap traps Tab/Shift+Tab and restores focus on cleanup', () => {
    const prevDoc = globalThis.document;
    const trigger = createMockElement();
    const container = createMockElement();
    const btn1 = createMockElement();
    const btn2 = createMockElement();
    container.children.push(btn1, btn2);

    globalThis.document = { activeElement: trigger, addEventListener() {}, removeEventListener() {} };
    try {
      const cleanup = createFocusTrap(container);
      assert.strictEqual(globalThis.document.activeElement, btn1);

      // Tab at last element wraps to first
      btn2.focus();
      let prevented = false;
      container.dispatchEvent('keydown', { key: 'Tab', shiftKey: false, preventDefault: () => { prevented = true; } });
      assert.strictEqual(prevented, true);
      assert.strictEqual(globalThis.document.activeElement, btn1);

      // Shift+Tab at first element wraps to last
      prevented = false;
      container.dispatchEvent('keydown', { key: 'Tab', shiftKey: true, preventDefault: () => { prevented = true; } });
      assert.strictEqual(prevented, true);
      assert.strictEqual(globalThis.document.activeElement, btn2);

      // Cleanup restores previously focused trigger
      cleanup();
      assert.strictEqual(globalThis.document.activeElement, trigger);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('createFocusTrap returns focus to an explicit opener that lost focus before the trap started', () => {
    const prevDoc = globalThis.document;
    const opener = createMockElement();
    const body = createMockElement();
    const container = createMockElement();
    container.children.push(createMockElement());

    // The page went inert first, which blurred the opener to <body>.
    globalThis.document = { activeElement: body, addEventListener() {}, removeEventListener() {} };
    try {
      const cleanup = createFocusTrap(container, { returnFocus: opener });
      cleanup();
      assert.strictEqual(globalThis.document.activeElement, opener);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('registerClickOutside fires only on outside mousedown and unsubscribes on cleanup', () => {
    const prevDoc = globalThis.document;
    const docListeners = new Map();
    const root = createMockElement();
    const insideChild = createMockElement();
    const outsideNode = createMockElement();
    root.children.push(insideChild);

    globalThis.document = {
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, new Set());
        docListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        docListeners.get(type)?.delete(fn);
      },
    };
    try {
      let count = 0;
      const cleanup = registerClickOutside(root, () => { count++; });
      const fireMouseDown = (target) => {
        for (const fn of docListeners.get('mousedown') ?? []) fn({ target });
      };

      fireMouseDown(insideChild);
      assert.strictEqual(count, 0);

      fireMouseDown(outsideNode);
      assert.strictEqual(count, 1);

      cleanup();
      fireMouseDown(outsideNode);
      assert.strictEqual(count, 1);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('registerClickOutside is SSR-safe and prefers element.ownerDocument (iframe support)', () => {
    const prevDoc = globalThis.document;
    globalThis.document = undefined;
    try {
      const cleanupNoDoc = registerClickOutside(createMockElement(), () => {});
      assert.doesNotThrow(() => cleanupNoDoc());
      const cleanupNullEl = registerClickOutside(null, () => {});
      assert.doesNotThrow(() => cleanupNullEl());

      const iframeListeners = new Map();
      const iframeDoc = {
        addEventListener(type, fn) {
          if (!iframeListeners.has(type)) iframeListeners.set(type, new Set());
          iframeListeners.get(type).add(fn);
        },
        removeEventListener(type, fn) {
          iframeListeners.get(type)?.delete(fn);
        },
      };
      const root = createMockElement();
      root.ownerDocument = iframeDoc;
      const outside = createMockElement();
      let closed = 0;
      const cleanup = registerClickOutside(root, () => { closed++; });
      assert.strictEqual(iframeListeners.get('mousedown').size, 1);
      for (const fn of iframeListeners.get('mousedown')) fn({ target: outside });
      assert.strictEqual(closed, 1);
      cleanup();
      assert.strictEqual(iframeListeners.get('mousedown').size, 0);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('Vue 2 DatePicker click-outside registers only while open and cleans up on close, disable, and beforeDestroy', async () => {
    const ts = (await import('typescript')).default;
    const lib = await import('../dist/index.js');
    const res = await compileMitosis({
      componentName: 'DatePicker',
      source: readComp('DatePicker'),
      targets: ['vue2'],
      normalize: true,
    });
    assert.strictEqual(res.success, true);
    const hostSfc = res.artifacts.find((a) => a.fileName === 'DatePicker.vue').code;
    const scriptBody = hostSfc.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1]
      .replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];\s*/g, '')
      .replace(/export\s+type\s+\{[^}]*\};\s*/g, '');
    const js = ts.transpileModule(scriptBody, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const exportsObj = {};
    compileFunction(js, ['exports', 'View', 'bindControllerProps', 'createInstanceId', 'disposeController', 'syncControllerEffects', 'datePickerController'])(
      exportsObj, {}, lib.bindControllerProps, lib.createInstanceId, lib.disposeController, lib.syncControllerEffects, lib.datePickerController
    );
    const options = exportsObj.default;

    const prevDoc = globalThis.document;
    const docListeners = new Map();
    globalThis.document = {
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, new Set());
        docListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        docListeners.get(type)?.delete(fn);
      },
    };
    try {
      const rootEl = createMockElement();
      rootEl.nodeType = 1;
      rootEl.querySelector = () => null;
      const insideEl = createMockElement();
      const outsideEl = createMockElement();
      rootEl.children.push(insideEl);
      const events = [];
      const ctx = {
        $props: { open: false, disabled: false },
        $attrs: {},
        $listeners: { 'open-change': (v) => events.push(v) },
        $el: rootEl,
        kdCtrlTick: 0,
      };
      options.created.call(ctx);
      Object.defineProperty(ctx, 'kdResolved', { get() { return options.computed.kdResolved.call(ctx); } });

      options.mounted.call(ctx);
      assert.strictEqual(docListeners.get('mousedown')?.size ?? 0, 0, 'closed mount must not register');

      ctx.$props.open = true;
      options.updated.call(ctx);
      assert.strictEqual(docListeners.get('mousedown').size, 1, 'opening must register once');

      for (const fn of docListeners.get('mousedown')) fn({ target: insideEl });
      assert.deepStrictEqual(events, [], 'inside click must not dismiss');

      for (const fn of docListeners.get('mousedown')) fn({ target: outsideEl });
      assert.deepStrictEqual(events, [false], 'outside click must emit onOpenChange(false)');

      ctx.$props.open = false;
      options.updated.call(ctx);
      assert.strictEqual(docListeners.get('mousedown').size, 0, 'closing must unregister');

      ctx.$props.open = true;
      options.updated.call(ctx);
      assert.strictEqual(docListeners.get('mousedown').size, 1);
      ctx.$props.disabled = true;
      options.updated.call(ctx);
      assert.strictEqual(docListeners.get('mousedown').size, 0, 'disabling while open must unregister');

      ctx.$props.disabled = false;
      options.updated.call(ctx);
      assert.strictEqual(docListeners.get('mousedown').size, 1);
      options.beforeDestroy.call(ctx);
      assert.strictEqual(docListeners.get('mousedown').size, 0, 'beforeDestroy while open must unregister');
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('Angular TimePicker click-outside registers after view checked while open and cleans up on close and ngOnDestroy', async () => {
    const ts = (await import('typescript')).default;
    const lib = await import('../dist/index.js');
    const res = await compileMitosis({
      componentName: 'TimePicker',
      source: readComp('TimePicker'),
      targets: ['angular'],
      normalize: true,
    });
    assert.strictEqual(res.success, true);
    const ngCode = res.artifacts.find((a) => a.fileName === 'TimePicker.ts').code
      .replace(/import\s+[\s\S]*?from\s+["'][^"']+["'];\s*/g, '')
      .replace(/export\s+type\s+\{[^}]*\};\s*/g, '')
      .replace(/@NgModule\([\s\S]*$/, '');
    const js = ts.transpileModule(ngCode, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, experimentalDecorators: true },
    }).outputText;

    class MockEmitter {
      constructor() { this.emitted = []; }
      emit(v) { this.emitted.push(v); }
    }
    const noopDec = () => () => {};
    const exportsObj = {};
    compileFunction(js, ['exports', 'ApplicationRef', 'Component', 'Directive', 'ContentChild', 'ElementRef', 'Input', 'Optional', 'Output', 'EventEmitter', 'forwardRef', 'KD_FIELD_HOST', 'bindControllerProps', 'createInstanceId', 'disposeController', 'syncControllerEffects', 'timePickerController'])(exportsObj, class {}, noopDec, noopDec, noopDec, class {}, noopDec, noopDec, noopDec, MockEmitter, (f) => f, {}, lib.bindControllerProps, lib.createInstanceId, lib.disposeController, lib.syncControllerEffects, lib.timePickerController);
    const TimePickerCls = exportsObj.default;

    const prevDoc = globalThis.document;
    const docListeners = new Map();
    globalThis.document = {
      addEventListener(type, fn) {
        if (!docListeners.has(type)) docListeners.set(type, new Set());
        docListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        docListeners.get(type)?.delete(fn);
      },
    };
    try {
      const rootEl = createMockElement();
      rootEl.nodeType = 1;
      rootEl.querySelector = () => null;
      const outsideEl = createMockElement();
      const inst = new TimePickerCls({ markForCheck() {} }, { nativeElement: rootEl });

      inst.open = true;
      inst.ngDoCheck();
      assert.strictEqual(docListeners.get('mousedown')?.size ?? 0, 0, 'ngDoCheck before view check must not register');

      inst.ngAfterViewChecked();
      assert.strictEqual(docListeners.get('mousedown').size, 1, 'ngAfterViewChecked while open must register');

      for (const fn of docListeners.get('mousedown')) fn({ target: outsideEl });
      assert.deepStrictEqual(inst.onOpenChange.emitted, [false]);

      inst.open = false;
      inst.ngDoCheck();
      inst.ngAfterViewChecked();
      assert.strictEqual(docListeners.get('mousedown').size, 0, 'closing must unregister');

      inst.open = true;
      inst.ngDoCheck();
      inst.ngAfterViewChecked();
      assert.strictEqual(docListeners.get('mousedown').size, 1);
      inst.ngOnDestroy();
      assert.strictEqual(docListeners.get('mousedown').size, 0, 'ngOnDestroy while open must unregister');
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('Svelte InputDropdown click-outside compiles cleanly for both SSR and DOM without leaking in SSR', async () => {
    const svelte = await import('svelte/compiler');
    const ts = (await import('typescript')).default;
    const res = await compileMitosis({
      componentName: 'InputDropdown',
      source: readComp('InputDropdown'),
      targets: ['svelte'],
      normalize: true,
    });
    assert.strictEqual(res.success, true);
    const viewCode = res.artifacts.find((a) => a.fileName === 'InputDropdownView.svelte').code;
    const hostCode = res.artifacts.find((a) => a.fileName === 'InputDropdown.svelte').code;
    const compileSvelte = async (code) => {
      const pre = await svelte.preprocess(code, {
        script: ({ content }) => ({
          code: ts.transpileModule(content, {
            compilerOptions: { target: ts.ScriptTarget.ESNext, verbatimModuleSyntax: false, preserveValueImports: true },
          }).outputText,
        }),
      });
      return {
        ssr: svelte.compile(pre.code, { generate: 'server' }),
        dom: svelte.compile(pre.code, { generate: 'client' }),
      };
    };
    const viewOut = await compileSvelte(viewCode);
    const hostOut = await compileSvelte(hostCode);
    assert.ok(viewOut.ssr.js.code.length > 0 && hostOut.ssr.js.code.length > 0);
    assert.ok(viewOut.dom.js.code.includes('__kdElAction'));
    assert.ok(hostOut.dom.js.code.includes('syncControllerEffects'));
    assert.ok(hostOut.dom.js.code.includes('onDestroy'));
  });

  it('React InputDropdown, DatePicker, and TimePicker render cleanly in SSR with document undefined', async () => {
    const React = (await import('react')).default;
    const { renderToStaticMarkup } = await import('react-dom/server');
    const prevDoc = globalThis.document;
    globalThis.document = undefined;
    try {
      const names = ['InputDropdown', 'DatePicker', 'TimePicker'];
      const mods = await Promise.all(names.map((name) => import(path.join(ROOT, 'library/react/dist', `${name}.js`))));
      for (const [index, name] of names.entries()) {
        const Comp = mods[index].default;
        const html = renderToStaticMarkup(React.createElement(Comp, { open: true }));
        assert.ok(html.length > 0, `${name} SSR produced empty markup`);
      }
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('handleDropdownKeyDown opens on ArrowDown, roves options, and closes on Escape', () => {
    const prevDoc = globalThis.document;
    const root = createMockElement();
    const trigger = createMockElement({ 'aria-haspopup': 'listbox' });
    const listbox = createMockElement({ role: 'listbox' });
    const opt1 = createMockElement({ role: 'option' });
    const opt2 = createMockElement({ role: 'option' });
    listbox.children.push(opt1, opt2);
    root.children.push(trigger, listbox);

    globalThis.document = { activeElement: trigger };
    try {
      let openState = null;
      handleDropdownKeyDown({ key: 'ArrowDown', preventDefault() {} }, root, false, (o) => { openState = o; });
      assert.strictEqual(openState, true);

      handleDropdownKeyDown({ key: 'ArrowDown', preventDefault() {} }, root, true, (o) => { openState = o; });
      assert.strictEqual(globalThis.document.activeElement, opt1);

      handleDropdownKeyDown({ key: 'ArrowDown', preventDefault() {} }, root, true, (o) => { openState = o; });
      assert.strictEqual(globalThis.document.activeElement, opt2);

      handleDropdownKeyDown({ key: 'Escape', preventDefault() {} }, root, true, (o) => { openState = o; });
      assert.strictEqual(openState, false);
      assert.strictEqual(globalThis.document.activeElement, trigger);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('findTypeaheadMatch supports case-insensitive matching, wrap-around, and repeated same letter cycles', () => {
    const labels = ['Cherry', 'Coconut', 'Cranberry', 'Date', 'Elderberry'];
    assert.strictEqual(typeof findTypeaheadMatch, 'function');

    // Case-insensitive initial prefix match
    assert.strictEqual(findTypeaheadMatch(labels, 'DA', -1), 3);
    assert.strictEqual(findTypeaheadMatch(labels, 'cran', -1), 2);

    // Wrap-around from the end of the list
    assert.strictEqual(findTypeaheadMatch(labels, 'ch', 3), 0);
    assert.strictEqual(findTypeaheadMatch(labels, 'co', 4), 1);

    // Repeated same letter cycles through matching options and wraps around
    assert.strictEqual(findTypeaheadMatch(labels, 'c', -1), 0);
    assert.strictEqual(findTypeaheadMatch(labels, 'c', 0), 1);
    assert.strictEqual(findTypeaheadMatch(labels, 'c', 1), 2);
    assert.strictEqual(findTypeaheadMatch(labels, 'c', 2), 0);
    assert.strictEqual(findTypeaheadMatch(labels, 'cc', 0), 1);
    assert.strictEqual(findTypeaheadMatch(labels, 'ccc', 1), 2);
    assert.strictEqual(findTypeaheadMatch(labels, 'cccc', 2), 0);

    // Empty / unmatched queries return -1
    assert.strictEqual(findTypeaheadMatch(labels, 'z', 0), -1);
    assert.strictEqual(findTypeaheadMatch(labels, '', 0), -1);
    assert.strictEqual(findTypeaheadMatch([], 'c', 0), -1);
  });

  it('handleDropdownKeyDown moves focus via typeahead prefix buffer and resets after 500 ms', async () => {
    const prevDoc = globalThis.document;
    const root = createMockElement();
    const trigger = createMockElement({ role: 'combobox', 'aria-haspopup': 'listbox' });
    const listbox = createMockElement({ role: 'listbox' });
    const optEng = createMockElement({ role: 'option', textContent: 'Engineering' });
    const optProd = createMockElement({ role: 'option', textContent: 'Product' });
    const optProc = createMockElement({ role: 'option', textContent: 'Procurement' });
    const optDes = createMockElement({ role: 'option', textContent: 'Design' });
    listbox.children.push(optEng, optProd, optProc, optDes);
    root.children.push(trigger, listbox);

    globalThis.document = { activeElement: trigger };
    try {
      // Printable character while trigger has focus moves focus to matching option
      let prevented = false;
      handleDropdownKeyDown({ key: 'p', preventDefault() { prevented = true; } }, root, true);
      assert.strictEqual(prevented, true);
      assert.strictEqual(globalThis.document.activeElement, optProd);

      // Typing 'r', 'o', 'c' within 500 ms extends prefix buffer 'proc' -> Procurement
      handleDropdownKeyDown({ key: 'r', preventDefault() {} }, root, true);
      handleDropdownKeyDown({ key: 'o', preventDefault() {} }, root, true);
      handleDropdownKeyDown({ key: 'c', preventDefault() {} }, root, true);
      assert.strictEqual(globalThis.document.activeElement, optProc);

      // Wait >500 ms for buffer reset, then repeated 'p' cycles Product -> Procurement -> Product
      await new Promise((r) => setTimeout(r, 540));
      handleDropdownKeyDown({ key: 'p', preventDefault() {} }, root, true);
      assert.strictEqual(globalThis.document.activeElement, optProd);
      handleDropdownKeyDown({ key: 'p', preventDefault() {} }, root, true);
      assert.strictEqual(globalThis.document.activeElement, optProc);
      handleDropdownKeyDown({ key: 'p', preventDefault() {} }, root, true);
      assert.strictEqual(globalThis.document.activeElement, optProd);

      // Typing inside an editable search input does not hijack focus
      const searchInput = createMockElement({ role: 'combobox', 'aria-autocomplete': 'list', type: 'search' });
      root.children.push(searchInput);
      searchInput.focus();
      let searchPrevented = false;
      handleDropdownKeyDown({ key: 'd', target: searchInput, preventDefault() { searchPrevented = true; } }, root, true);
      assert.strictEqual(searchPrevented, false);
      assert.strictEqual(globalThis.document.activeElement, searchInput);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('InputDropdown and InputDropdownItem follow WAI-ARIA combobox and option patterns across all 5 targets', async () => {
    const dropdownSrc = readComp('InputDropdown');
    const itemSrc = readComp('InputDropdownItem');

    // Select-only trigger role="combobox", aria-controls only while open, stable listbox id
    assert.match(dropdownSrc, /role=\{props\.showSearch \? undefined : 'combobox'\}/);
    assert.match(dropdownSrc, /aria-controls=\{props\.snapshot\.isOpen \? props\.id \+ '-listbox' : undefined\}/);
    assert.match(dropdownSrc, /id=\{props\.id \+ '-listbox'\}\s+role="listbox"/);

    // Editable search input gets role="combobox", aria-autocomplete="list", aria-controls, aria-expanded
    assert.match(dropdownSrc, /<input[^>]*role="combobox"/);
    assert.match(dropdownSrc, /<input[^>]*aria-autocomplete="list"/);
    assert.match(dropdownSrc, /<input[^>]*aria-expanded=\{props\.snapshot\.isOpen\}/);

    // InputDropdownItem keeps role="option", aria-selected, and stable id
    assert.match(itemSrc, /role="option"/);
    assert.match(itemSrc, /aria-selected=\{props\.selected\}/);
    assert.match(itemSrc, /\bid=\{/);

    const cases = [['InputDropdown', dropdownSrc], ['InputDropdownItem', itemSrc]];
    const compiled = await Promise.all(cases.map(([name, source]) => compileMitosis({
      componentName: name,
      source,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true },
      normalize: true,
    })));
    for (const [index, [name]] of cases.entries()) {
      const res = compiled[index];
      assert.strictEqual(res.success, true, `${name} failed: ${JSON.stringify(res.errors)}`);
    }
  });

  it('visible text is part of the accessible name and the select-all checkbox exposes a valid mixed state', async () => {
    const fab = readComp('FAB');
    assert.match(fab, /aria-label=\{props\.size === 'extended' \? undefined : props\.ariaLabel \|\| 'Action'\}/);
    const datePicker = readComp('DatePicker');
    assert.match(datePicker, /aria-label=\{panel\.monthShortLabel \+ ', select month'\}/);
    assert.match(datePicker, /aria-label=\{panel\.yearLabel \+ ', select year'\}/);
    const header = readComp('TableCheckboxHeaderCell');
    assert.doesNotMatch(header, /type="checkbox"/, 'aria-checked="mixed" is invalid on a native checkbox');
    assert.match(header, /<button\s+type="button"\s+role="checkbox"/);
    assert.match(header, /aria-checked=\{props\.indeterminate \? 'mixed' : props\.checked \? 'true' : 'false'\}/);
    const cases = [['FAB', fab], ['TableCheckboxHeaderCell', header]];
    const compiled = await Promise.all(cases.map(([name, source]) => compileMitosis({ componentName: name, source, targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'], checks: { lint: true, types: true, targets: true }, normalize: true })));
    for (const [index, [name]] of cases.entries()) {
      const res = compiled[index];
      assert.strictEqual(res.success, true, `${name} failed: ${JSON.stringify(res.errors)}`);
    }
  });

  it('an uncontrolled InputDropdown stores the picked option and closes; controlled consumers hear both changes', () => {
    const option = (attrs) => ({ getAttribute: (n) => attrs[n] ?? null, disabled: attrs.disabled === true });
    const clickOn = (opt) => ({ target: { closest: (sel) => (sel === '[role="option"]' ? opt : null) } });
    const picked = [];
    handleListboxClick(clickOn(option({ 'data-value': 'resign' })), (v) => picked.push(v));
    handleListboxClick(clickOn(option({ 'data-value': 'x', 'aria-disabled': 'true' })), (v) => picked.push(v));
    handleListboxClick(clickOn(option({ 'data-value': 'y', disabled: true })), (v) => picked.push(v));
    handleListboxClick(clickOn(null), (v) => picked.push(v));
    handleListboxClick(clickOn(option({ 'data-value': 'ng' })), { emit: (v) => picked.push(`emit:${v}`) });
    assert.deepEqual(picked, ['resign'], 'Tier 1 helpers accept plain functions only (Angular adapter wraps EventEmitter)');

    let state = { open: true };
    const setState = (next) => { state = { ...state, ...(typeof next === 'function' ? next(state) : next) }; };
    const calls = [];
    const raw = { onValueChange: (v) => calls.push(['value', v]), onOpenChange: (o) => calls.push(['open', o]), onSelect: (v) => calls.push(['select', v]) };
    bindControllerProps(raw, state, setState, inputDropdownController).onSelect('resign');
    assert.equal(state.value, 'resign');
    assert.equal(state.open, false);
    assert.deepEqual(calls, [['select', 'resign'], ['value', 'resign'], ['open', false]]);

    const dropdown = readComp('InputDropdown');
    assert.match(dropdown, /role="listbox"[^>]*onClick=\{\(event\) => handleListboxClick\(event, props\.onSelect\)\}/);
    assert.match(readComp('InputDropdownItem'), /role="option"\s+data-value=\{props\.value\}/);
  });

  it('Checkbox uses WAI-ARIA button role="checkbox" for mixed state with Enter preventDefault and hidden form input', async () => {
    const checkbox = readComp('Checkbox');
    assert.doesNotMatch(checkbox, /type="checkbox"/, 'aria-checked="mixed" is invalid on a native checkbox');
    assert.match(checkbox, /<button\s+type="button"\s+role="checkbox"/);
    assert.match(checkbox, /aria-checked=\{props\.indeterminate \? 'mixed' : props\.checked \? 'true' : 'false'\}/);
    assert.match(checkbox, /aria-required=\{props\.required \|\| undefined\}/);
    assert.match(checkbox, /onKeyDown=\{\(event\) => event\.key === 'Enter' && event\.preventDefault\(\)\}/);
    assert.match(
      checkbox,
      /<Show when=\{props\.name && props\.checked && !props\.disabled\}><input type="hidden" name=\{props\.name\} value=\{props\.value \|\| 'on'\} \/><\/Show>/
    );
    const res = await compileMitosis({
      componentName: 'Checkbox',
      source: checkbox,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true },
      normalize: true,
    });
    assert.strictEqual(res.success, true, `Checkbox failed: ${JSON.stringify(res.errors)}`);
  });

  it('R44: MenuItem only renders aria-expanded when the item has a submenu (hasSubmenu or expanded)', async () => {
    const menuSrc = readComp('MenuItem');
    assert.match(menuSrc, /hasSubmenu\?:\s*boolean/);
    assert.match(menuSrc, /aria-expanded=\{props\.hasSubmenu \|\| props\.expanded \? Boolean\(props\.expanded\) : undefined\}/);
    const res = await compileMitosis({
      componentName: 'MenuItem',
      source: menuSrc,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true },
      normalize: true,
    });
    assert.strictEqual(res.success, true, `MenuItem failed: ${JSON.stringify(res.errors)}`);

    const React = (await import('react')).default;
    const { renderToStaticMarkup } = await import('react-dom/server');
    const ts = (await import('typescript')).default;
    const utilsMod = await import('../dist/index.js');
    const reactCode = res.artifacts.find((a) => a.target === 'react').code
      .replace(/import\s+\*\s+as\s+React\s+from\s+["']react["'];/, '')
      .replace(/import\s*\{[^}]+\}\s*from\s*["']\.\/utils["'];/, '');
    const js = ts.transpileModule(reactCode, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020 } }).outputText;
    const exportsObj = {};
    compileFunction(js, ['exports', 'React', 'cn', 'ICON_PATHS', 'bindControllerProps', 'menuItemController', 'getMenuButtonClass', 'getMenuBadgeClass', 'getMenuSubClass', 'getMenuSafeHref'])(
      exportsObj, React, (...a) => a.filter(Boolean).join(' '), { chevronRight: 'M0 0' },
      utilsMod.bindControllerProps, utilsMod.menuItemController,
      utilsMod.getMenuButtonClass, utilsMod.getMenuBadgeClass, utilsMod.getMenuSubClass, utilsMod.getMenuSafeHref
    );
    const MenuItemComp = exportsObj.default;

    const leafHtml = renderToStaticMarkup(React.createElement(MenuItemComp, { label: 'Leaf Item' }));
    assert.doesNotMatch(leafHtml, /aria-expanded/, 'leaf MenuItem must not render aria-expanded');

    const collapsedSubHtml = renderToStaticMarkup(React.createElement(MenuItemComp, { label: 'Parent', hasSubmenu: true, expanded: false }));
    assert.match(collapsedSubHtml, /aria-expanded="false"/, 'collapsed parent MenuItem with hasSubmenu must render aria-expanded="false"');

    const expandedSubHtml = renderToStaticMarkup(React.createElement(MenuItemComp, { label: 'Parent', expanded: true }));
    assert.match(expandedSubHtml, /aria-expanded="true"/, 'expanded MenuItem must render aria-expanded="true"');
  });

  it('R42: Tooltip defaults focusable to false, sets aria-describedby on focused child trigger, removes on blur, and uses focusin/focusout on Vue/Svelte/Angular', async () => {
    const tooltipSrc = readComp('Tooltip');
    assert.match(tooltipSrc, /focusable:\s*false/);
    const res = await compileMitosis({
      componentName: 'Tooltip',
      source: tooltipSrc,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true },
      normalize: true,
    });
    assert.strictEqual(res.success, true, `Tooltip failed: ${JSON.stringify(res.errors)}`);

    const viewOf = (target) => res.artifacts.find((a) => a.target === target && (target === 'react' || /View\./.test(a.fileName))).code;
    assert.match(viewOf('vue3'), /@focusin=/);
    assert.match(viewOf('vue3'), /@focusout=/);
    assert.match(viewOf('vue2'), /@focusin=/);
    assert.match(viewOf('vue2'), /@focusout=/);
    assert.match(viewOf('svelte'), /on:focusin=/);
    assert.match(viewOf('svelte'), /on:focusout=/);
    assert.match(viewOf('angular'), /\(focusin\)=/);
    assert.match(viewOf('angular'), /\(focusout\)=/);

    const wrapper = createMockElement();
    const childBtn = {
      attrs: {},
      getAttribute(k) { return this.attrs[k] ?? null; },
      setAttribute(k, v) { this.attrs[k] = v; },
      removeAttribute(k) { delete this.attrs[k]; },
    };
    handleTooltipFocus({ target: childBtn, currentTarget: wrapper }, 'tip-save');
    assert.strictEqual(childBtn.getAttribute('aria-describedby'), 'tip-save');

    let dismissReset = null;
    handleTooltipBlur({ target: childBtn, currentTarget: wrapper }, 'tip-save', false, true, (d) => { dismissReset = d; });
    assert.strictEqual(childBtn.getAttribute('aria-describedby'), null);
    assert.strictEqual(dismissReset, false);
  });

  it('Review #10: InputDropdown, DatePicker, and TimePicker return focus to the trigger after Enter/Space selection or Escape', () => {
    const prevDoc = globalThis.document;
    try {
      // 1. InputDropdown Enter/Space selection & handleListboxClick return focus to trigger
      const ddRoot = createMockElement();
      const ddTrigger = createMockElement({ 'data-floating-anchor': true, 'aria-haspopup': 'listbox' });
      const listbox = createMockElement({ role: 'listbox' });
      let picked = null;
      const opt1 = createMockElement({ role: 'option', 'data-value': 'ops' });
      opt1.parentElement = listbox;
      opt1.click = () => handleListboxClick({ target: { closest: () => opt1 }, currentTarget: listbox }, (v) => { picked = v; });
      listbox.parentElement = ddRoot;
      listbox.children.push(opt1);
      ddRoot.children.push(ddTrigger, listbox);

      globalThis.document = { activeElement: opt1 };
      handleDropdownKeyDown({ key: 'Enter', target: opt1, preventDefault() {} }, ddRoot, true, () => {});
      assert.strictEqual(picked, 'ops');
      assert.strictEqual(globalThis.document.activeElement, ddTrigger, 'Enter on dropdown option must return focus to trigger');

      // 2. DatePicker handleGridKeyDown Enter/Space returns focus to trigger
      const dpRoot = createMockElement();
      const dpTrigger = createMockElement({ 'data-floating-anchor': true, 'aria-haspopup': 'dialog' });
      const dpDialog = createMockElement({ role: 'dialog', class: 'w-[250px]' });
      const dpCell = createMockElement({ 'data-day': '18' });
      dpDialog.parentElement = dpRoot;
      dpRoot.children.push(dpTrigger, dpDialog);
      const dpGrid = {
        closest: (sel) => (sel === '[role="dialog"]' ? dpDialog : null),
        querySelector: () => dpCell,
      };
      globalThis.document = { activeElement: dpCell };
      let selectedDate = null;
      handleGridKeyDown(
        { key: 'Enter', currentTarget: dpGrid, target: dpCell, preventDefault() {} },
        { year: 2026, month: 11, day: 18, focusedDay: 18 },
        () => {},
        (sel) => { selectedDate = sel; }
      );
      assert.deepStrictEqual(selectedDate, { year: 2026, month: 11, day: 18 });
      assert.strictEqual(globalThis.document.activeElement, dpTrigger, 'DatePicker Enter selection must restore focus to trigger');

      // 3. DatePicker / TimePicker handleOverlayEscape closes and restores focus to trigger
      const tpRoot = createMockElement();
      const tpTrigger = createMockElement({ 'data-floating-anchor': true, 'aria-haspopup': 'dialog' });
      const tpBtn = createMockElement();
      tpRoot.children.push(tpTrigger, tpBtn);
      globalThis.document = { activeElement: tpBtn };
      let tpOpen = true;
      handleOverlayEscape({ key: 'Escape', currentTarget: tpRoot, target: tpBtn, preventDefault() {} }, true, (o) => { tpOpen = o; });
      assert.strictEqual(tpOpen, false);
      assert.strictEqual(globalThis.document.activeElement, tpTrigger, 'Escape inside DatePicker/TimePicker must restore focus to trigger');
    } finally {
      globalThis.document = prevDoc;
    }
  });
});

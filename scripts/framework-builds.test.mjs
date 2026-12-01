import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { vue2SfcToModule, withDependents } from './framework-builds.mjs';
import { renderRegistry } from './registry.mjs';

describe('secondary framework preview builds (@komerce-design/docs)', () => {
  it('propagates a failure to every component that transitively imports it', () => {
    const sources = new Map([
      ['Badge', 'export default {}'],
      ['TableCellValue', 'import { BadgeModule } from "./Badge";'],
      ['Table', 'import TableCellValue from "./TableCellValue.vue";'],
      ['Avatar', 'import { cn } from "./utils";'],
    ]);
    const errors = withDependents(sources, { Badge: 'boom' });
    assert.deepEqual(Object.keys(errors).sort(), ['Badge', 'Table', 'TableCellValue']);
    assert.equal(errors.Table, 'Depends on TableCellValue, which failed to build.');
  });

  it('turns a Vue 2 SFC into an ES module with a render function and .js sibling imports', async () => {
    const compiler = await import('vue2/compiler-sfc');
    const sfc = `<template>\n  <Badge :label="label" />\n</template>\n\n<script lang="ts">\nimport Badge from "./Badge.vue";\nimport { cn } from "./utils";\n\nexport default {\n  name: "demo",\n  components: { Badge },\n  props: { label: { default: "" } },\n  data() {\n    return { cn };\n  },\n};\n</script>\n`;
    const code = vue2SfcToModule(sfc, 'Demo.vue', compiler);
    assert.match(code, /from "\.\/Badge\.js"/);
    assert.match(code, /from "\.\/utils"/, 'utils (exposed via data(), as Mitosis does) stays shared via the Vite resolver');
    assert.match(code, /__sfc__\.render = render;/);
    assert.match(code, /export default __sfc__;/);
    assert.throws(() => vue2SfcToModule('<template><template v-for="x in xs" :key="x"><i /></template></template>', 'Bad.vue', compiler), /cannot be keyed/);
  });

  it('keeps script-only Vue 2 SFCs (controller hosts with a render function)', async () => {
    const compiler = await import('vue2/compiler-sfc');
    const host = `<script>\nimport View from './DatePickerView.vue';\nexport default {\n  name: "kd-date-picker",\n  render(h) { return h(View); },\n};\n</script>\n`;
    const code = vue2SfcToModule(host, 'DatePicker.vue', compiler);
    assert.match(code, /from '\.\/DatePickerView\.js'/);
    assert.match(code, /render\(h\) \{ return h\(View\); \}/);
    assert.doesNotMatch(code, /__sfc__\.render = render;/);
    assert.match(code, /export default __sfc__;/);
  });

  it('registers only the framework modules that were built, plus their diagnostics', () => {
    const registry = renderRegistry({
      componentNames: ['Avatar', 'Badge'],
      exampleParents: ['Avatar'],
      metaMap: {},
      built: { vue2: new Set(['Avatar', 'Badge', 'AvatarExample']), angular: new Set(['Avatar']) },
      errors: { Badge: { angular: 'children' }, AvatarExample: { angular: 'Depends on X' } },
    });
    assert.match(registry, /'Avatar': \{ vue3: .*vue2: \(\) => import\('\.\/vue2\/Avatar\.js'\), angular: \(\) => import\('\.\/angular\/Avatar\.js'\) \}/);
    assert.match(registry, /'Badge': \{ vue3: .*vue2: \(\) => import\('\.\/vue2\/Badge\.js'\) \}/);
    assert.doesNotMatch(registry, /angular\/Badge\.js|angular\/AvatarExample\.js/);
    assert.match(registry, /export type PreviewFramework = 'vue3' \| 'react' \| 'svelte' \| 'vue2' \| 'angular';/);
    assert.match(registry, /"Badge": \{\s*"angular": "children"\s*\}/);
  });

  it('R32 regression: trusted click with mid-propagation microtask re-render toggles Vue 3 Checkbox and SwitchButton once without reverting or polluting value', async () => {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const ts = (await import('typescript')).default;
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const compiler = await import('@komerce-design/mitosis-compiler');

    const previewDefaultsPath = path.resolve(__dirname, '../.vitepress/theme/components/PreviewDefaults.ts');
    const rawTs = await fs.readFile(previewDefaultsPath, 'utf-8');
    const strippedTs = rawTs
      .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .replace(/const today = getToday\(\);/, 'const today = { year: 2026, month: 11, day: 23 };');
    const jsCode = ts.transpileModule(strippedTs, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    const modUrl = `data:text/javascript;base64,${Buffer.from(jsCode).toString('base64')}`;
    const { DEFAULT_PROPS_BY_COMPONENT, buildInteractivePreviewProps } = await import(modUrl);

    // 1. SwitchButton trusted click: <button> @click runs first, microtask re-renders props, then click bubbles to <label>
    {
      let interactiveProps = { ...DEFAULT_PROPS_BY_COMPONENT.SwitchButton };
      let ctrlState = {};
      const setCtrlState = (updater) => { ctrlState = updater(ctrlState); };
      const updateProps = (patch) => { interactiveProps = { ...interactiveProps, ...patch }; };

      const renderSwitch = () => {
        const previewProps = buildInteractivePreviewProps(interactiveProps, updateProps);
        const bound = compiler.bindControllerProps(previewProps, ctrlState, setCtrlState, compiler.switchButtonController);
        return { previewProps, bound };
      };

      // Initial render (checked: true)
      const r1 = renderSwitch();
      assert.equal(r1.bound.checked, true);

      // Step 1: <button role="switch"> @click fires onCheckedChange(!checked)
      r1.bound.onCheckedChange(!r1.bound.checked);
      // Step 2: Trusted event microtask checkpoint runs Vue 3 re-render before click bubbles to <label>
      const r2 = renderSwitch();
      assert.equal(r2.bound.checked, false, 'SwitchButton should be false after button @click');
      // Step 3: click finishes bubbling to root <label> (if onClick fell through or runs)
      r2.previewProps.onClick?.();
      const r3 = renderSwitch();
      assert.equal(r3.bound.checked, false, 'SwitchButton must stay false and not revert to true on label click');
      assert.equal(interactiveProps.value, undefined, 'SwitchButton string value prop must not be overwritten with a boolean');
    }

    // 2. Checkbox trusted click: click bubbles to <label> first, microtask re-renders props, then <input> fires @change
    {
      let interactiveProps = { ...DEFAULT_PROPS_BY_COMPONENT.Checkbox };
      let ctrlState = {};
      const setCtrlState = (updater) => { ctrlState = updater(ctrlState); };
      const updateProps = (patch) => { interactiveProps = { ...interactiveProps, ...patch }; };

      const renderCheckbox = () => {
        const previewProps = buildInteractivePreviewProps(interactiveProps, updateProps);
        const bound = compiler.bindControllerProps(previewProps, ctrlState, setCtrlState, compiler.checkboxController);
        return { previewProps, bound };
      };

      const r1 = renderCheckbox();
      assert.equal(r1.bound.checked, true);

      // Step 1: click bubbles to <label> before post-click activation change event
      r1.previewProps.onClick?.();
      // Step 2: Trusted event microtask checkpoint runs Vue 3 re-render before <input> change event
      const r2 = renderCheckbox();
      // Step 3: <input type="checkbox"> fires @change -> onCheckedChange(!checked)
      r2.bound.onCheckedChange(!r2.bound.checked);
      const r3 = renderCheckbox();
      assert.equal(r3.bound.checked, false, 'Checkbox must toggle once (true -> false) and not revert to true');
      assert.equal(interactiveProps.value, undefined, 'Checkbox string value prop must not be overwritten with a boolean');
    }
  });
});

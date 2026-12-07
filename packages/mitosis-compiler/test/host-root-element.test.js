import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis } from '../dist/index.js';
import { renameSvelteView } from '../dist/host-svelte.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const COMPONENTS_DIR = resolve(__dirname, '../../../src/components');

const SCRIPT_BLOCK = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const isModule = (attrs) => /context=["']module["']|\bmodule\b/.test(attrs);

/** Returns the instance script body and the first markup tag (outside script/style blocks). */
function inspectView(code) {
  const scripts = [...code.matchAll(SCRIPT_BLOCK)];
  const instance = scripts.find((m) => !isModule(m[1]));
  const markup = code.replace(SCRIPT_BLOCK, '').replace(/<style\b[\s\S]*?<\/style>/g, '');
  const firstTag = markup.match(/<[a-z][a-z0-9-]*\b[^>]*>/)?.[0] ?? '';
  return { scripts, instance, firstTag };
}

// The host passes the view's root element to syncControllerEffects through __onKdEl. If the action
// lands on a <script> tag or the prop lives in the module script, rootEl stays null and every DOM
// effect (floating position, click outside, focus return) silently never runs in Svelte.
describe('Svelte views hand their root element to the controller host', () => {
  it('renameSvelteView wires the first markup element and the instance script, not the module script', () => {
    const view = `<script context="module" lang="ts">\n  export interface DemoProps { open?: boolean }\n</script>\n\n<script lang="ts">\n  export let open = false;\n</script>\n\n<div data-kd class="root"><span>{open}</span></div>\n`;
    const { scripts, instance, firstTag } = inspectView(renameSvelteView(view, []));
    assert.equal(scripts.length, 2);
    assert.match(firstTag, /^<div use:__kdElAction\b/);
    assert.match(instance[2], /export let __onKdEl\b/);
    assert.doesNotMatch(scripts.find((m) => isModule(m[1]))[2], /__onKdEl|__kdElAction/);
  });

  for (const name of ['DatePicker', 'TimePicker', 'InputDropdown', 'Dialog', 'Checkbox']) {
    it(`${name}View.svelte attaches the element action to its root`, async () => {
      const source = readFileSync(resolve(COMPONENTS_DIR, `${name}.lite.tsx`), 'utf8');
      const res = await compileMitosis({ componentName: name, source, targets: ['svelte'], normalize: true });
      assert.equal(res.success, true, JSON.stringify(res.errors));
      const view = res.artifacts.find((a) => a.fileName === `${name}View.svelte`);
      assert.ok(view, `${name}View.svelte not emitted`);
      const { instance, firstTag } = inspectView(view.code);
      assert.doesNotMatch(view.code, /<script[^>]*use:__kdElAction/);
      assert.match(firstTag, /use:__kdElAction\b/);
      assert.match(instance[2], /export let __onKdEl\b/);
    });
  }
});

// Vue 3 teleports the Dialog, so the host cannot use the view's $el (a placeholder node); the view
// exposes the modal layer through ref="__kdEl" instead.
describe('Vue 3 Dialog exposes its modal layer to the controller host', () => {
  it('puts ref="__kdEl" on the data-modal-layer element', async () => {
    const source = readFileSync(resolve(COMPONENTS_DIR, 'Dialog.lite.tsx'), 'utf8');
    const res = await compileMitosis({ componentName: 'Dialog', source, targets: ['vue3'], normalize: true });
    assert.equal(res.success, true, JSON.stringify(res.errors));
    const view = res.artifacts.find((a) => a.fileName === 'DialogView.vue');
    assert.ok(view, 'DialogView.vue not emitted');
    assert.match(view.code, /<div\b[^>]*\bref="__kdEl"[^>]*:?data-modal-layer|<div\b[^>]*:?data-modal-layer[^>]*\bref="__kdEl"/);
    assert.match(view.code, /defineExpose\(\{ __kdEl \}\)/);
  });
});

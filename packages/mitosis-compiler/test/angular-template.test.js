import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileMitosis, hoistRepeatedProjections, neverReturnFalseFromEvents, promoteListItemHost } from '../dist/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const readComp = (name) => readFileSync(resolve(__dirname, `../../../src/components/${name}.lite.tsx`), 'utf8');

async function compileAngular(name) {
  const res = await compileMitosis({ componentName: name, source: readComp(name), targets: ['angular'], checks: { lint: false, types: false, targets: false } });
  return res.artifacts.find((a) => a.target === 'angular').code;
}

const countDefaultSlots = (code) => (code.match(/<ng-content\s*>\s*<\/ng-content\s*>/g) || []).length;

describe('Angular template structure', () => {
  it('hoists a slot rendered in several branches into one ng-template and leaves single slots alone', () => {
    const tpl = 'template: `<a *ngIf="x"><ng-content></ng-content></a><span *ngIf="!x"><ng-content></ng-content></span><ng-content select="[icon]"></ng-content>`';
    const out = hoistRepeatedProjections(tpl);
    assert.strictEqual(countDefaultSlots(out), 1);
    assert.strictEqual((out.match(/\*ngTemplateOutlet="__projection0"/g) || []).length, 2);
    assert.match(out, /template: `<ng-template #__projection0><ng-content><\/ng-content><\/ng-template>/);
    assert.strictEqual((out.match(/<ng-content select="\[icon\]">/g) || []).length, 1);
    assert.strictEqual(hoistRepeatedProjections('template: `<ng-content></ng-content>`'), 'template: `<ng-content></ng-content>`');
  });

  it('makes the host the list item for an <li> root, but not for a controller view', () => {
    const plain = '@Component({\n  selector: "kd-item",\n  template: `\n    <li class="a"></li>`,\n})';
    const out = promoteListItemHost(plain);
    assert.match(out, /host: \{ role: "listitem" \}/);
    assert.match(out, /<li role="none" class="a">/);
    const view = promoteListItemHost(plain.replace('kd-item', 'kd-item-view'));
    assert.doesNotMatch(view, /role: "listitem"/);
    assert.match(view, /<li role="none"/);
    assert.strictEqual(promoteListItemHost('@Component({ template: `<div></div>` })'), '@Component({ template: `<div></div>` })');
    const dynamic = promoteListItemHost('@Component({\n  selector: "kd-e",\n  template: `<li\n  [attr.role]="onClick ? undefined : \'presentation\'" [attr.aria-hidden]="onClick ? undefined : \'true\'" class="a"></li>`,\n})');
    assert.match(dynamic, /'\[attr\.role\]': "\(onClick \? undefined : 'presentation'\) \?\? 'listitem'"/);
    assert.match(dynamic, /'\[attr\.aria-hidden\]': "onClick \? undefined : 'true'"/);
    assert.match(dynamic, /<li role="none"\s+class="a">/);
  });

  it('projects children into every rendered branch of BreadcrumbItem and TableHeaderCell', async () => {
    for (const name of ['BreadcrumbItem', 'TableHeaderCell']) {
      const code = await compileAngular(name);
      assert.strictEqual(countDefaultSlots(code), 1, `${name} must declare its default slot once`);
      assert.match(code, /\*ngTemplateOutlet="__projection0"/);
    }
  });

  it('gives every <li>-root component a listitem host on Angular', async () => {
    for (const name of ['BreadcrumbItem', 'BreadcrumbEllipsis', 'StepperItem', 'InputMultipleFileUploadItem']) {
      const code = await compileAngular(name);
      assert.match(code, /host: \{ (role: "listitem"|'\[attr\.role\]': "[^"]*\?\? 'listitem'")/, name);
      assert.doesNotMatch(code, /<li role="none"[^>]*\[attr\.role\]/, name);
      assert.match(code, /<li role="none"/, name);
    }
  });

  it('logical event statements never return false, so Angular does not call preventDefault', async () => {
    const tpl = 'template: `<button (keydown)="$event.key === \'Enter\' && $event.preventDefault()" (click)="go()" (blur)="a || b()" (focus)="x && y(); true"></button>`';
    const out = neverReturnFalseFromEvents(tpl);
    assert.match(out, /\(keydown\)="\$event\.key === 'Enter' && \$event\.preventDefault\(\); true"/);
    assert.match(out, /\(click\)="go\(\)"/);
    assert.match(out, /\(blur\)="a \|\| b\(\); true"/);
    assert.match(out, /\(focus\)="x && y\(\); true"/);
    for (const name of ['Checkbox', 'Dialog', 'Tooltip']) {
      const code = await compileAngular(name);
      const logical = [...code.matchAll(/\([\w.:-]+\)="([^"]*)"/g)].map((m) => m[1]).filter((b) => /&&|\|\|/.test(b));
      assert.ok(logical.length > 0, name);
      for (const body of logical) assert.match(body, /; true$/, `${name}: ${body}`);
    }
  });

  it('R55: counts named icon slots in Angular conditions and forwards slot presence through controller hosts for Button and InputText', async () => {
    const buttonRes = await compileMitosis({
      componentName: 'Button',
      source: readComp('Button'),
      targets: ['angular'],
      normalize: true,
    });
    assert.strictEqual(buttonRes.success, true, JSON.stringify(buttonRes.errors));
    const buttonCode = buttonRes.artifacts[0].code;
    assert.match(buttonCode, /@Directive\(\{\s*standalone:\s*false,\s*selector:\s*"\[leftIcon\],\[slot=leftIcon\]"\s*\}\)\s*export class ButtonLeftIconSlot/);
    assert.match(buttonCode, /@ContentChild\(ButtonLeftIconSlot,\s*\{\s*read:\s*ElementRef\s*\}\)\s*__content_leftIcon\?:/);
    assert.match(buttonCode, /get __hasSlot_leftIcon\(\):\s*boolean/);
    assert.match(buttonCode, /\*ngIf="showLeftIcon && !\(leftIcon \|\| __hasSlot_leftIcon\)"/);
    assert.match(buttonCode, /\*ngIf="showRightIcon && !\(rightIcon \|\| __hasSlot_rightIcon\)"/);
    assert.match(buttonCode, /\*ngIf="!leftIcon">\s*<ng-content select="\[leftIcon\],\[slot=leftIcon\]">/);
    assert.match(buttonCode, /exports:\s*\[Button,\s*ButtonLeftIconSlot,\s*ButtonRightIconSlot\]/);

    const inputRes = await compileMitosis({
      componentName: 'InputText',
      source: readComp('InputText'),
      targets: ['angular'],
      normalize: true,
    });
    assert.strictEqual(inputRes.success, true, JSON.stringify(inputRes.errors));
    const inputView = inputRes.artifacts.find((a) => a.fileName === 'InputTextView.ts').code;
    const inputHost = inputRes.artifacts.find((a) => a.fileName === 'InputText.ts').code;
    assert.match(inputView, /\*ngIf="\(leftIcon \|\| __hasSlot_leftIcon\)"/);
    assert.match(inputView, /\*ngIf="showLeftIcon && !\(leftIcon \|\| __hasSlot_leftIcon\)"/);
    assert.match(inputView, /\*ngIf="!snapshot\.isValidating && \(rightIcon \|\| __hasSlot_rightIcon\)"/);
    assert.match(inputView, /\*ngIf="!snapshot\.isValidating && showRightIcon && !\(rightIcon \|\| __hasSlot_rightIcon\)"/);
    assert.match(inputView, /@Input\(\)\s+__hasSlot_leftIcon\s*=\s*false;/);
    assert.match(inputHost, /@Directive\(\{\s*standalone:\s*false,\s*selector:\s*"\[leftIcon\],\[slot=leftIcon\]"\s*\}\)\s*export class InputTextLeftIconSlot/);
    assert.match(inputHost, /\[__hasSlot_leftIcon\]="__hasSlot_leftIcon"/);
    assert.match(inputHost, /\[__hasSlot_rightIcon\]="__hasSlot_rightIcon"/);
    assert.match(inputHost, /exports:\s*\[InputText,\s*InputTextPrefixSlot,\s*InputTextLeftIconSlot,\s*InputTextRightIconSlot,\s*InputTextSuffixSlot\]/);

    const listItemRes = await compileMitosis({
      componentName: 'ListItem',
      source: readComp('ListItem'),
      targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'],
      normalize: true,
    });
    assert.strictEqual(listItemRes.success, true, JSON.stringify(listItemRes.errors));
    const liReact = listItemRes.artifacts.find((a) => a.target === 'react').code;
    assert.match(liReact, /marker\?:\s*React\.ReactNode/);
    const liVue3 = listItemRes.artifacts.find((a) => a.target === 'vue3').code;
    assert.match(liVue3, /<slot name="marker">\{\{ marker \}\}<\/slot>/);
    assert.match(liVue3, /v-if="\(marker \|\| \$slots\.marker\)"/);
    const liSvelte = listItemRes.artifacts.find((a) => a.target === 'svelte').code;
    assert.match(liSvelte, /\{#if \$\$slots\.marker\}<slot name="marker" \/>\{:else\}\{marker \?\? ""\}\{\/if\}/);
    assert.match(liSvelte, /\{#if \(marker \|\| \$\$slots\.marker\)\}/);
    const liAngular = listItemRes.artifacts.find((a) => a.target === 'angular').code;
    assert.match(liAngular, /export class ListItemMarkerSlot/);
    assert.match(liAngular, /<ng-content select="\[marker\],\[slot=marker\]"><\/ng-content><ng-container \*ngIf="marker">\{\{ marker \}\}<\/ng-container>/);
  });

  it('normalizes camelCase boolean attributes like readOnly to null when false on Angular', async () => {
    for (const name of ['InputText', 'InputTextArea']) {
      const code = await compileAngular(name);
      assert.doesNotMatch(code, /\[attr\.readOnly\]="readOnly"/, `${name} must not emit raw [attr.readOnly]="readOnly"`);
      assert.match(code, /\[attr\.readonly\]="\(readOnly\) \? '' : null"/, `${name} must normalize readOnly to [attr.readonly]`);
    }
  });

  it('binds native form control value as DOM property [value] instead of [attr.value] so form.reset() clears typed inputs on Angular', async () => {
    for (const name of ['InputText', 'InputTextArea']) {
      const code = await compileAngular(name);
      assert.doesNotMatch(code, /\[attr\.value\]="value"/, `${name} must not emit [attr.value] on native input/textarea`);
      assert.match(code, /\[value\]="\(value\) \?\? ''"/, `${name} must bind live DOM [value] property`);
    }
  });

  it('compiles prefix and suffix as universal ReactNode/slot props on InputText across all 5 frameworks', async () => {
    const res = await compileMitosis({
      componentName: 'InputText',
      source: readComp('InputText'),
      targets: ['react', 'vue3', 'vue2', 'svelte', 'angular'],
      normalize: true,
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const reactCode = res.artifacts.find((a) => a.target === 'react').code;
    assert.match(reactCode, /prefix\?:\s*React\.ReactNode/);
    assert.match(reactCode, /suffix\?:\s*React\.ReactNode/);
    const vue3View = res.artifacts.find((a) => a.target === 'vue3' && a.fileName === 'InputTextView.vue').code;
    assert.match(vue3View, /<slot name="prefix">\{\{ prefix \}\}<\/slot>/);
    assert.match(vue3View, /<slot name="suffix">\{\{ suffix \}\}<\/slot>/);
    const svelteView = res.artifacts.find((a) => a.target === 'svelte' && a.fileName === 'InputTextView.svelte').code;
    assert.match(svelteView, /<slot name="prefix" \/>\{:else\}\{prefix \?\? ""\}\{\/if\}/);
    assert.match(svelteView, /<slot name="suffix" \/>\{:else\}\{suffix \?\? ""\}\{\/if\}/);
    const angularHost = res.artifacts.find((a) => a.target === 'angular' && a.fileName === 'InputText.ts').code;
    assert.match(angularHost, /export class InputTextPrefixSlot/);
    assert.match(angularHost, /export class InputTextSuffixSlot/);
  });
});

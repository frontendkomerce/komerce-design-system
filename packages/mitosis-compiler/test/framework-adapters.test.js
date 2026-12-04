import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  compileMitosis,
  bindControllerProps,
  checkboxController,
  inputTextController,
  inputDropdownController,
  datePickerController,
  timePickerController,
  tooltipController,
  dialogController,
  toastController,
  disposeController,
  syncControllerEffects,
} from '../dist/index.js';
import { adaptVue2Output } from '../dist/adapter-vue2.js';

describe('Tier 2 — Native Framework Adapters (React, Vue 3, Svelte)', () => {
  it('adaptReactOutput normalizes onInput -> onChange, colspan -> colSpan, and injects React.useState controller', async () => {
    const source = `import { useDefaultProps } from '@builder.io/mitosis';
import { cn, bindControllerProps } from './utils';

export interface DemoInputProps {
  value?: string;
  onValueChange?: (val: string) => void;
}

export default function DemoInput(props: DemoInputProps) {
  useDefaultProps<DemoInputProps>({ value: '' });
  return (
    <table>
      <tbody>
        <tr>
          <td colspan={2}>
            <input type="text" class={cn('px-2')} value={props.value} onInput={(e) => props.onValueChange && props.onValueChange(e.target.value)} />
          </td>
        </tr>
      </tbody>
    </table>
  );
}`;
    const res = await compileMitosis({ componentName: 'DemoInput', source, targets: ['react', 'vue3', 'svelte'], normalize: true });
    assert.strictEqual(res.success, true);
    const reactArt = res.artifacts.find((a) => a.target === 'react');
    assert.ok(reactArt);
    assert.ok(reactArt.code.includes('colSpan={2}'));
    assert.ok(reactArt.code.includes('onChange={'));
    assert.ok(reactArt.code.includes('React.useState'));
    assert.ok(reactArt.code.includes('bindControllerProps'));
  });

  it('adaptVue3Output wraps array defaults in withDefaults with factory functions () => []', async () => {
    const source = `import { useDefaultProps, For } from '@builder.io/mitosis';
import { cn } from './utils';

export interface DemoListProps {
  items?: string[];
}

export default function DemoList(props: DemoListProps) {
  useDefaultProps<DemoListProps>({ items: [] });
  return (
    <ul class={cn('list-none')}>
      <For each={props.items}>{(item) => <li key={item}>{item}</li>}</For>
    </ul>
  );
}`;
    const res = await compileMitosis({ componentName: 'DemoList', source, targets: ['vue3'], normalize: true });
    assert.strictEqual(res.success, true);
    assert.ok(res.artifacts[0].code.includes('items: () => []'));
  });

  it('preserves static className prop passed to child components in Vue 3 and Vue 2 output', async () => {
    const source = `import { useDefaultProps } from '@builder.io/mitosis';
import Tooltip from './Tooltip.lite';

export interface BarHostProps {
  label?: string;
}

export default function BarHost(props: BarHostProps) {
  useDefaultProps<BarHostProps>({ label: 'Mon' });
  return (
    <div class="w-full">
      <Tooltip text={props.label} className="kd:h-full kd:w-full">
        <div class="kd:h-full kd:w-full kd:bg-chart-series-1" />
      </Tooltip>
    </div>
  );
}`;
    const res = await compileMitosis({
      componentName: 'BarHost',
      source,
      targets: ['vue3', 'vue2'],
      checks: { lint: false, types: false, targets: false },
      normalize: true,
    });
    assert.strictEqual(res.success, true);
    const vue3Code = res.artifacts.find((a) => a.target === 'vue3').code;
    const vue2Code = res.artifacts.find((a) => a.target === 'vue2').code;
    assert.match(vue3Code, /:className="['"]kd:h-full kd:w-full['"]"/, 'Vue 3 must pass static className to child component');
    assert.match(vue2Code, /:className="['"]kd:h-full kd:w-full['"]"/, 'Vue 2 must pass static className to child component');
  });

  it('bindControllerProps keeps uncontrolled state and lets controlled props win', () => {
    let state = {};
    const setState = (fn) => { state = fn(state); };
    const u1 = bindControllerProps({}, state, setState, checkboxController);
    assert.strictEqual(u1.checked, undefined);
    u1.onCheckedChange(true);
    assert.strictEqual(bindControllerProps({}, state, setState, checkboxController).checked, true);

    let controlledState = {};
    const setControlled = (fn) => { controlledState = fn(controlledState); };
    let forwarded = null;
    const props = { checked: false, onCheckedChange: (c) => { forwarded = c; } };
    bindControllerProps(props, controlledState, setControlled, checkboxController).onCheckedChange(true);
    assert.strictEqual(forwarded, true);
    assert.strictEqual(bindControllerProps(props, controlledState, setControlled, checkboxController).checked, false);

    const seeded = bindControllerProps({ defaultChecked: true }, {}, () => {}, checkboxController);
    assert.strictEqual(seeded.checked, true);
  });

  it('per-component specs expose only their own handlers and ignore DOM events', () => {
    const state = {};
    const inputBound = bindControllerProps({ value: '' }, state, () => {}, inputTextController);
    assert.strictEqual(typeof inputBound.onValueChange, 'function');
    assert.strictEqual(typeof inputBound.onChange, 'function');
    for (const foreign of ['onSelect', 'onHourSelect', 'onMonthStep', 'onGridSelect', 'onInputChange', 'onSort', 'onPageChange', 'onOpenChange']) {
      assert.strictEqual(inputBound[foreign], undefined, `InputText must not receive ${foreign}`);
    }
    let dropdownState = { value: 'initial' };
    let forwardedEvent = null;
    const dropdown = bindControllerProps({ onSelect: (ev) => { forwardedEvent = ev; } }, dropdownState, (fn) => { dropdownState = fn(dropdownState); }, inputDropdownController);
    const syntheticEvent = { target: { value: 'abc' }, nativeEvent: {}, currentTarget: {} };
    dropdown.onSelect(syntheticEvent);
    assert.strictEqual(forwardedEvent, syntheticEvent);
    assert.strictEqual(dropdownState.value, 'initial');
    dropdown.onSelect('b');
    assert.deepStrictEqual([dropdownState.value, dropdownState.open], ['b', false]);
  });

  it('date and time specs commit values like the previous controller', () => {
    let dateState = {};
    const emitted = [];
    const date = bindControllerProps({ year: 2026, month: 3, onValueChange: (v) => emitted.push(v) }, dateState, (fn) => { dateState = fn(dateState); }, datePickerController);
    date.onOpenChange(true);
    assert.strictEqual(dateState.open, true);
    bindControllerProps({ year: 2026, month: 3, onValueChange: (v) => emitted.push(v) }, dateState, (fn) => { dateState = fn(dateState); }, datePickerController).onSelect(9);
    assert.deepStrictEqual(emitted, ['2026-03-09']);
    assert.strictEqual(dateState.open, false);

    let timeState = {};
    const times = [];
    bindControllerProps({ onValueChange: (v) => times.push(v) }, timeState, (fn) => { timeState = fn(timeState); }, timePickerController).onInputChange('14:30');
    assert.deepStrictEqual(times, ['14:30']);
    assert.strictEqual(timeState.selectedHour, 14);
  });

  it('computes DatePicker snapshot once in datePickerController.resolve and omits getDatePickerState calls from compiled React DatePicker', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    let state = {};
    const set = (fn) => { state = fn(state); };
    const bound = bindControllerProps({ mode: 'single', today: '2026-11-23' }, state, set, datePickerController);
    assert.ok(bound.snapshot && bound.snapshot.monthLabel.includes('2026'), `expected snapshot.monthLabel to contain 2026, got ${bound.snapshot?.monthLabel}`);

    const dpPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../src/components/DatePicker.lite.tsx');
    const dpSource = fs.readFileSync(dpPath, 'utf8');
    const res = await compileMitosis({ componentName: 'DatePicker', source: dpSource, targets: ['react'], normalize: true });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const reactCode = res.artifacts.find((a) => a.target === 'react').code;
    assert.ok(!reactCode.includes('getDatePickerState('), 'compiled React DatePicker must not call getDatePickerState(');
  });

  it('dismiss actions also report onOpenChange(false) so controlled dialogs close, and respect preventClose', () => {
    const events = [];
    const props = { open: true, onOpenChange: (o) => events.push(['open', o]), onCancel: () => events.push(['cancel']) };
    bindControllerProps(props, {}, () => {}, dialogController).onCancel();
    assert.deepStrictEqual(events, [['cancel'], ['open', false]]);

    const blocked = [];
    const lockedProps = { open: true, preventClose: true, onOpenChange: (o) => blocked.push(['open', o]), onCancel: () => blocked.push(['cancel']), onClose: () => blocked.push(['close']) };
    const boundLocked = bindControllerProps(lockedProps, {}, () => {}, dialogController);
    boundLocked.onCancel();
    boundLocked.onClose();
    assert.deepStrictEqual(blocked, []);
  });

  it('toast controller auto-dismisses, pauses on hover and stops its timer on dispose', async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let state = {};
    const set = (fn) => { state = fn(state); };
    const closed = [];
    const raw1 = { duration: 40, onClose: () => closed.push('close') };
    const res1 = bindControllerProps(raw1, state, set, toastController);
    syncControllerEffects(null, raw1, res1, state, set, toastController);
    await wait(80);
    assert.deepStrictEqual(closed, ['close'], 'expires after duration');
    assert.strictEqual(state.open, false);

    let hovered = {};
    const setHovered = (fn) => { hovered = fn(hovered); };
    const hoverClosed = [];
    const raw2 = { duration: 40, onClose: () => hoverClosed.push(1) };
    const res2 = bindControllerProps(raw2, hovered, setHovered, toastController);
    syncControllerEffects(null, raw2, res2, hovered, setHovered, toastController);
    res2.onToastEnter();
    await wait(80);
    assert.deepStrictEqual(hoverClosed, [], 'hover pauses the timer');
    disposeController(hovered, toastController);

    let disposed = {};
    const setDisposed = (fn) => { disposed = fn(disposed); };
    const disposedClosed = [];
    const raw3 = { duration: 40, onClose: () => disposedClosed.push(1) };
    const res3 = bindControllerProps(raw3, disposed, setDisposed, toastController);
    syncControllerEffects(null, raw3, res3, disposed, setDisposed, toastController);
    disposeController(disposed, toastController);
    await wait(80);
    assert.deepStrictEqual(disposedClosed, [], 'dispose stops the timer');
  });

  it('warns once in development when a key switches between controlled and uncontrolled', () => {
    const warnings = [];
    const original = console.warn;
    console.warn = (msg) => warnings.push(msg);
    try {
      const state = {};
      bindControllerProps({ open: true }, state, () => {}, tooltipController);
      bindControllerProps({}, state, () => {}, tooltipController);
      bindControllerProps({}, state, () => {}, tooltipController);
    } finally {
      console.warn = original;
    }
    assert.strictEqual(warnings.length, 1);
    assert.match(warnings[0], /"open" is changing from controlled to uncontrolled/);
  });

  it('adaptSvelteOutput and adaptVue3Output preserve whole-object props and useDefaultProps for get*State(props)', async () => {
    const source = `import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getDatePickerState } from './utils';

export interface MiniDatePickerProps {
  open?: boolean;
  value?: number;
  month?: number;
  year?: number;
  placeholder?: string;
  className?: string;
}

export default function MiniDatePicker(props: MiniDatePickerProps) {
  useDefaultProps({
    open: false,
    value: 15,
    month: 10,
    year: 2026,
    placeholder: 'Pick date',
    className: '',
  });
  return (
    <div class={cn('relative', props.className)}>
      <span>{getDatePickerState(props).displayText}</span>
      <Show when={props.open}>
        <div role="dialog">{getDatePickerState(props).monthLabel}</div>
      </Show>
    </div>
  );
}`;
    const res = await compileMitosis({
      componentName: 'MiniDatePicker',
      source,
      targets: ['vue3', 'svelte'],
      normalize: true,
    });
    assert.strictEqual(res.success, true);
    const svelteArt = res.artifacts.find((a) => a.target === 'svelte');
    const vue3Art = res.artifacts.find((a) => a.target === 'vue3');
    assert.ok(svelteArt);
    assert.ok(vue3Art);
    assert.ok(svelteArt.code.includes('export let month'));
    assert.ok(svelteArt.code.includes('export let year'));
    assert.ok(svelteArt.code.includes('$: props = {'));
    assert.ok(vue3Art.code.includes('month: 10'));
    assert.ok(vue3Art.code.includes('year: 2026'));
  });

  it('adaptVue2Output and adaptAngularOutput preserve whole-object props, useDefaultProps, and synthesize props binding', async () => {
    const source = `import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getDatePickerState } from './utils';

export interface MiniDatePickerProps {
  open?: boolean;
  value?: number;
  month?: number;
  year?: number;
  placeholder?: string;
  className?: string;
}

export default function MiniDatePicker(props: MiniDatePickerProps) {
  useDefaultProps({
    open: false,
    value: 15,
    month: 10,
    year: 2026,
    placeholder: 'Pick date',
    className: '',
  });
  return (
    <div class={cn('relative', props.className)}>
      <span>{getDatePickerState(props).displayText}</span>
      <Show when={props.open}>
        <div role="dialog">{getDatePickerState(props).monthLabel}</div>
      </Show>
    </div>
  );
}`;
    const res = await compileMitosis({
      componentName: 'MiniDatePicker',
      source,
      targets: ['vue2', 'angular'],
      normalize: true,
    });
    assert.strictEqual(res.success, true);
    const vue2Art = res.artifacts.find((a) => a.target === 'vue2');
    const angularArt = res.artifacts.find((a) => a.target === 'angular');
    assert.ok(vue2Art);
    assert.ok(angularArt);

    // Vue 2 assertions: props backfilled, computed.props() present
    assert.ok(vue2Art.code.includes('month: { default: 10 }'));
    assert.ok(vue2Art.code.includes('year: { default: 2026 }'));
    assert.ok(vue2Art.code.includes('computed: {'));
    assert.ok(vue2Art.code.includes('props() {'));

    // Angular assertions: selector prefixed, @Input() backfilled, get props() present
    assert.ok(angularArt.code.includes('selector: "kd-mini-date-picker, mini-date-picker"'));
    assert.ok(angularArt.code.includes('@Input() month: MiniDatePickerProps["month"] = defaultProps["month"];'));
    assert.ok(angularArt.code.includes('@Input() year: MiniDatePickerProps["year"] = defaultProps["year"];'));
    assert.ok(angularArt.code.includes('get props(): this {'));
  });

  it('imports every sibling NgModule that the Angular NgModule references', async () => {
    const res = await compileMitosis({
      componentName: 'BadgeExample',
      source: `import Badge from '../components/Badge.lite';
import BadgeItem from './BadgeItem.lite';

export default function BadgeExample() {
  return <Badge><BadgeItem /></Badge>;
}`,
      targets: ['angular'],
      checks: { lint: false },
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const code = res.artifacts.find((a) => a.target === 'angular').code;
    const referenced = (code.match(/imports:\s*\[([^\]]*)\]/)?.[1] || '')
      .split(',')
      .map((m) => m.trim())
      .filter((m) => m && m !== 'CommonModule');
    assert.deepStrictEqual(referenced.sort(), ['BadgeItemModule', 'BadgeModule']);
    assert.ok(code.includes('import { BadgeModule } from "../components/Badge";'));
    assert.ok(code.includes('import { BadgeItemModule } from "./BadgeItem";'));
    assert.ok(!/import Badge(Item)? from/.test(code), 'no unused default component imports');
  });

  it('keeps Angular selectors and sibling tags distinct from native elements', async () => {
    const angularOf = async (componentName, source) =>
      (await compileMitosis({ componentName, source, targets: ['angular'], checks: { lint: false } })).artifacts.find((a) => a.target === 'angular').code;

    const button = await angularOf('Button', `export default function Button(props: { children?: any }) { return <button type="button">{props.children}</button>; }`);
    assert.match(button, /selector: "kd-button"/, 'no bare `button` alias that would capture its own native <button>');
    assert.match(button, /<button\b/);

    const composite = await angularOf(
      'Toolbar',
      `import Button from './Button.lite';
import Badge from './Badge.lite';
export default function Toolbar() { return <div><button type="button">native</button><Button>Save</Button><Badge>New</Badge></div>; }`
    );
    assert.match(composite, /selector: "kd-toolbar, toolbar"/, 'non-native names keep the bare alias');
    assert.match(composite, /<kd-button\b/);
    assert.match(composite, /<kd-badge\b/);
    assert.strictEqual((composite.match(/<button\b/g) || []).length, 1, 'only the native button stays <button>');
  });

  it('emits Vue 2 templates that the Vue 2 compiler accepts and whose handlers actually run', async () => {
    const res = await compileMitosis({
      componentName: 'Demo',
      source: `import { useDefaultProps, Show, For } from '@builder.io/mitosis';

export interface DemoProps { open?: boolean; items?: string[]; onPick?: (item: string) => void; }

export default function Demo(props: DemoProps) {
  useDefaultProps({ open: false, items: [] });
  return (
    <Show when={props.open}>
      <ul>
        <For each={props.items}>
          {(item) => <li key={item} onClick={(event) => props.onPick && props.onPick(item)}>{item}</li>}
        </For>
      </ul>
    </Show>
  );
}`,
      targets: ['vue2'],
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const code = res.artifacts.find((a) => a.target === 'vue2').code;
    assert.doesNotMatch(code, /<template[^>]*:key=/, 'no key on <template v-for>');
    assert.match(code, /<li\s+:key="item"/);
    assert.match(code, /<ul\s+(?:v-on="\$listeners"\s+)?v-if="open">/, 'single-root <Show> moves v-if onto <ul> without display:contents wrapper');
    assert.doesNotMatch(code, /display:\s*contents/, 'single-root <Show> must not emit display:contents wrapper');
    assert.doesNotMatch(code, /@click="async /);

    const { compileTemplate } = await import('vue2/compiler-sfc');
    const template = code.slice('<template>'.length, code.lastIndexOf('</template>'));
    const compiled = compileTemplate({ source: template, filename: 'Demo.vue', isProduction: true });
    assert.deepStrictEqual(compiled.errors, []);
    assert.match(compiled.code, /on:\{"click":\(event\) =>/, 'handler is bound directly, not wrapped as a statement');
  });

  it('compiles TableVirtualSpacer for Vue 2 with v-if directly on <tr> and no display:contents wrapper', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
    const src = fs.readFileSync(path.join(rootDir, 'src/components/TableVirtualSpacer.lite.tsx'), 'utf8');
    const res = await compileMitosis({
      componentName: 'TableVirtualSpacer',
      source: src,
      targets: ['vue2'],
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const code = res.artifacts.find((a) => a.target === 'vue2').code;
    assert.doesNotMatch(code, /display:\s*contents/, 'TableVirtualSpacer must not wrap <tr> in display:contents div');
    assert.match(code, /<tr\s+(?:v-on="\$listeners"\s+)?v-if="Boolean\(height && height > 0\)"/, 'v-if must be placed directly on root <tr>');
    const { compileTemplate } = await import('vue2/compiler-sfc');
    const template = code.slice('<template>'.length, code.lastIndexOf('</template>'));
    const compiled = compileTemplate({ source: template, filename: 'TableVirtualSpacer.vue', isProduction: true });
    assert.deepStrictEqual(compiled.errors, []);
  });

  it('emits Angular 19+ compatible metadata, unique defaults, $event bindings and template globals', async () => {
    const res = await compileMitosis({
      componentName: 'Demo',
      source: `import { useDefaultProps, Show } from '@builder.io/mitosis';

export interface DemoProps { label?: string; src?: string; onPick?: (files: any) => void; className?: string; }

export default function Demo(props: DemoProps) {
  useDefaultProps({ label: 'Demo', src: '', className: '' });
  return (
    <div>
      <Show when={Boolean(props.src)}><span>{Math.max(1, 2)}</span></Show>
      <input type="file" disabled={!props.src} onChange={(event) => props.onPick && props.onPick(event)} />
    </div>
  );
}`,
      targets: ['angular'],
      checks: { lint: false },
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const code = res.artifacts.find((a) => a.target === 'angular').code;
    assert.match(code, /@Component\(\{\s*standalone: false, selector: "kd-demo, demo"/);
    const defaults = code.match(/const defaultProps: any = \{([\s\S]*?)\};/)[1];
    for (const key of ['label', 'src', 'className']) {
      assert.strictEqual(defaults.match(new RegExp(`\\b${key}:`, 'g')).length, 1, `${key} declared once`);
    }
    assert.match(code, /\(change\)="[^"]*\$event[^"]*"/);
    assert.doesNotMatch(code.match(/template:\s*`([\s\S]*?)`/)[1], /(?<![$\w.])event\b/);
    assert.ok(code.includes('protected readonly Boolean = Boolean;'));
    assert.ok(code.includes('protected readonly Math = Math;'));
    assert.ok(!code.includes('protected readonly Number'), 'only globals used by the template');
    assert.match(code, /\[attr\.disabled\]="\(!src\) \? '' : null"/, 'false removes the boolean attribute');
  });

  it('enforces framework-specific children & compound component idioms across React, Vue 3, Svelte, Vue 2, and Angular', async () => {
    // Self-contained compound fixture: adapter idioms must not depend on the (regenerated) template baseline.
    const siblingSources = {
      CardItem: `import { useDefaultProps } from '@builder.io/mitosis';
export interface CardItemProps { className?: string; children?: any; }
export default function CardItem(props: CardItemProps) {
  useDefaultProps({ className: '' });
  return <li class={props.className}>{props.children}</li>;
}`,
    };
    const res = await compileMitosis({
      componentName: 'Card',
      source: `import { useDefaultProps, Show } from '@builder.io/mitosis';
import CardItem from './CardItem.lite';
export interface CardProps { className?: string; children?: any; }
export default function Card(props: CardProps) {
  useDefaultProps({ className: '' });
  return (
    <ul class={props.className}>
      <Show when={props.children}>{props.children}</Show>
      <CardItem>Static item</CardItem>
    </ul>
  );
}`,
      siblingSources,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true, render: true },
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));

    const reactArt = res.artifacts.find((a) => a.target === 'react');
    const vue3Art = res.artifacts.find((a) => a.target === 'vue3');
    const svelteArt = res.artifacts.find((a) => a.target === 'svelte');
    const vue2Art = res.artifacts.find((a) => a.target === 'vue2');
    const angularArt = res.artifacts.find((a) => a.target === 'angular');

    // React: children?: React.ReactNode + compound Object.assign
    assert.ok(reactArt.code.includes('children?: React.ReactNode'));
    assert.ok(!reactArt.code.includes('children?: any'));
    assert.ok(reactArt.code.includes('Object.assign(Card, { Item: CardItem, CardItem })'), reactArt.code.match(/Object\.assign\([^)]*\)/)?.[0]);

    // Vue 3: defineSlots + no children prop in CardProps / withDefaults
    assert.ok(vue3Art.code.includes('defineSlots<{ default?: () => any }>()'));
    assert.ok(!vue3Art.code.includes('children?: any'));
    assert.ok(!vue3Art.code.includes('children: undefined'));

    // Svelte: interface $$Slots + no children in CardProps / export let
    assert.ok(svelteArt.code.includes('interface $$Slots'));
    assert.ok(!svelteArt.code.includes('children?: any'));
    assert.ok(!svelteArt.code.includes('export let children'));

    // Vue 2: no children in CardProps
    assert.ok(!vue2Art.code.includes('children?: any'));

    // Angular: no @Input() children and <ng-content> unwrapped from *ngIf="children"
    assert.ok(!angularArt.code.includes('children?: any'));
    assert.ok(!angularArt.code.includes('@Input() children'));
    assert.ok(!angularArt.code.includes('*ngIf="children"'));
    assert.match(angularArt.code, /<ng-content><\/ng-content\s*>/);
    assert.match(angularArt.code, /<kd-card-item\b/);
  });

  it('adapts *Icon?: any props into dynamic component + slot rendering across all 5 targets', async () => {
    const buttonSource = `
import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface ButtonProps {
  disabled?: boolean;
  showLeftIcon?: boolean;
  showRightIcon?: boolean;
  leftIcon?: any;
  rightIcon?: any;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function Button(props: ButtonProps) {
  useDefaultProps({
    disabled: false,
    showLeftIcon: false,
    showRightIcon: false,
    className: '',
  });

  return (
    <button
      type="button"
      disabled={props.disabled}
      class={cn(
        props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-[0.97]',
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.leftIcon}
      <Show when={props.showLeftIcon && !props.leftIcon}>
        <svg aria-hidden="true" class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d={ICON_PATHS.plus} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Show>
      {props.children}
      {props.rightIcon}
      <Show when={props.showRightIcon && !props.rightIcon}>
        <svg aria-hidden="true" class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d={ICON_PATHS.arrowRight} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Show>
    </button>
  );
}
`;
    const res = await compileMitosis({
      componentName: 'Button',
      source: buttonSource,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true, render: true },
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));

    const reactArt = res.artifacts.find((a) => a.target === 'react');
    const vue3Art = res.artifacts.find((a) => a.target === 'vue3');
    const svelteArt = res.artifacts.find((a) => a.target === 'svelte');
    const vue2Art = res.artifacts.find((a) => a.target === 'vue2');
    const angularArt = res.artifacts.find((a) => a.target === 'angular');

    // React: supports passing either ComponentType (e.g. Lucide icon component) or ReactNode
    assert.ok(reactArt.code.includes('leftIcon?: React.ReactNode | React.ComponentType<any>'));
    assert.ok(reactArt.code.includes('rightIcon?: React.ReactNode | React.ComponentType<any>'));
    assert.ok(reactArt.code.includes('React.createElement(props.leftIcon'));
    assert.ok(reactArt.code.includes('React.createElement(props.rightIcon'));

    // Vue 3: dynamic <component :is="leftIcon"> + named <slot name="leftIcon" /> + defineSlots
    assert.ok(vue3Art.code.includes('<component :is="leftIcon" v-if="leftIcon" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="leftIcon" />'));
    assert.ok(vue3Art.code.includes('<component :is="rightIcon" v-if="rightIcon" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="rightIcon" />'));
    assert.ok(vue3Art.code.includes('leftIcon?: () => any'));
    assert.ok(vue3Art.code.includes('rightIcon?: () => any'));

    // Svelte: <svelte:component this={leftIcon}> + named <slot name="leftIcon" /> + $$Slots
    assert.ok(svelteArt.code.includes('<svelte:component this={leftIcon} class="kd:h-4 kd:w-4 kd:shrink-0" />'));
    assert.ok(svelteArt.code.includes('<slot name="leftIcon" />'));
    assert.ok(svelteArt.code.includes('leftIcon: Record<string, never>'));
    assert.ok(svelteArt.code.includes('rightIcon: Record<string, never>'));

    // Vue 2: dynamic <component :is="leftIcon"> + named <slot name="leftIcon" />
    assert.ok(vue2Art.code.includes('<component :is="leftIcon" v-if="leftIcon" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="leftIcon" />'));
    assert.ok(vue2Art.code.includes('<component :is="rightIcon" v-if="rightIcon" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="rightIcon" />'));

    // Angular: *ngComponentOutlet + content projection select="[leftIcon],[slot=leftIcon]"
    assert.ok(angularArt.code.includes('*ngComponentOutlet="leftIcon"'));
    assert.ok(angularArt.code.includes('*ngComponentOutlet="rightIcon"'));
    assert.ok(angularArt.code.includes('select="[leftIcon],[slot=leftIcon]"'));
    assert.ok(angularArt.code.includes('select="[rightIcon],[slot=rightIcon]"'));

    // Also verify singular `icon` prop (used by FAB, Toggle, TabItem, CardHeader, TableEmpty, TopbarTrigger, Toast)
    const fabRes = await compileMitosis({
      componentName: 'FAB',
      source: `import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';
export interface FABProps { icon?: any; showIcon?: boolean; disabled?: boolean; children?: any; onClick?: () => void; }
export default function FAB(props: FABProps) {
  useDefaultProps({ showIcon: true, disabled: false });
  return (
    <button type="button" disabled={props.disabled} class={cn(props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-[0.97]')} onClick={() => !props.disabled && props.onClick && props.onClick()}>
      {props.icon}
      <Show when={props.showIcon && !props.icon}>
        <svg aria-hidden="true" class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d={ICON_PATHS.plus} stroke-linecap="round" /></svg>
      </Show>
      {props.children}
    </button>
  );
}`,
      targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
      checks: { lint: true, types: true, targets: true, render: true },
    });
    assert.strictEqual(fabRes.success, true, JSON.stringify(fabRes.errors));
    assert.ok(fabRes.artifacts.find((a) => a.target === 'react').code.includes('icon?: React.ReactNode | React.ComponentType<any>'));
    assert.ok(fabRes.artifacts.find((a) => a.target === 'vue3').code.includes('<component :is="icon" v-if="icon" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="icon" />'));
    assert.ok(fabRes.artifacts.find((a) => a.target === 'svelte').code.includes('<svelte:component this={icon} class="kd:h-4 kd:w-4 kd:shrink-0" />'));
    assert.ok(fabRes.artifacts.find((a) => a.target === 'vue2').code.includes('<component :is="icon" v-if="icon" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="icon" />'));
    assert.ok(fabRes.artifacts.find((a) => a.target === 'angular').code.includes('*ngComponentOutlet="icon"'));
  });

  it('adaptVue2Output rewrites unmounted() lifecycle hook to beforeDestroy() without touching methods', async () => {
    const res = await compileMitosis({
      componentName: 'TimerBox',
      source: `import { onMount, onUnMount } from '@builder.io/mitosis';

export default function TimerBox() {
  onMount(() => {
    console.log('mounted');
  });
  onUnMount(() => {
    console.log('cleanup');
  });
  return <div>Timer</div>;
}`,
      targets: ['vue2'],
      checks: { lint: false },
    });
    assert.strictEqual(res.success, true, JSON.stringify(res.errors));
    const vue2Code = res.artifacts.find((a) => a.target === 'vue2').code;
    assert.match(vue2Code, /\bbeforeDestroy\(\)\s*\{/);
    assert.doesNotMatch(vue2Code, /\bunmounted\(\)\s*\{/);

    const direct = adaptVue2Output(
      `<template><div></div></template>\n<script>\nexport default {\n  name: "sample",\n  unmounted() {\n    this.unmounted();\n  },\n  methods: {\n    unmounted() {},\n  },\n};\n</script>`
    );
    assert.match(direct, /\n  beforeDestroy\(\) \{/);
    assert.match(direct, /this\.unmounted\(\);/);
    assert.match(direct, /methods:\s*\{\s*unmounted\(\) \{\}/);
  });

  it('adaptVue2Output strips async from multiline and inline @input/@<event> handlers so Vue 2 compiles cleanly', async () => {
    const out = adaptVue2Output(
      `<template>\n  <div>\n    <input\n      @input="\n        async (event) =>\n          handleTextInput(event, disabled, onValueChange, onChange)\n      "\n      @change="async (event) => onChange(event)"\n      v-on:blur="async event => onBlur(event)"\n    />\n  </div>\n</template>`
    );
    assert.doesNotMatch(out, /@input="[\s\S]*?async\s+/);
    assert.doesNotMatch(out, /@change="async\s+/);
    assert.doesNotMatch(out, /v-on:blur="async\s+/);
    assert.match(out, /@input="\s*\(event\) =>/);

    const { compileTemplate } = await import('vue2/compiler-sfc');
    const template = out.slice('<template>'.length, out.lastIndexOf('</template>'));
    const compiled = compileTemplate({ source: template, filename: 'InputText.vue', isProduction: true });
    assert.deepStrictEqual(compiled.errors, []);
    assert.doesNotMatch(compiled.code, /functionasync/);
    assert.match(compiled.code, /on:\{"input":\(event\) =>/);
  });

  it('adaptVue2Output prefixes component name with kd- without touching props.name defaults or triggering Vue 2 reserved-tag warnings', async () => {
    const cases = [
      ['Button', '<button type="button">{props.children}</button>', 'kd-button'],
      ['Table', '<table><tbody><tr><td>Cell</td></tr></tbody></table>', 'kd-table'],
      ['Slider', '<input type="range" />', 'kd-slider'],
      ['Checkbox', '<input type="checkbox" name={props.name} />', 'kd-checkbox'],
    ];
    const Vue2 = (await import('vue2')).default;
    const warnings = [];
    const prevWarn = Vue2.config.warnHandler;
    Vue2.config.warnHandler = (msg) => warnings.push(msg);

    try {
      for (const [componentName, jsx, expectedName] of cases) {
        const source = `import { useDefaultProps } from '@builder.io/mitosis';
export interface ${componentName}Props { name?: string; children?: any; }
export default function ${componentName}(props: ${componentName}Props) {
  useDefaultProps({ name: '${componentName.toLowerCase()}' });
  return ${jsx};
}`;
        const res = await compileMitosis({
          componentName,
          source,
          targets: ['vue2'],
          checks: { lint: false },
        });
        assert.strictEqual(res.success, true, JSON.stringify(res.errors));
        const code = res.artifacts.find((a) => a.target === 'vue2').code;
        assert.match(code, new RegExp(`export default \\{\\s*name: "${expectedName}",`));
        if (componentName === 'Checkbox') {
          assert.ok(code.includes('name: { default: "checkbox" }'), 'props.name default must stay unprefixed');
        }
        Vue2.extend({ name: expectedName, template: '<div></div>' });
      }
      assert.deepStrictEqual(warnings, [], `Unexpected Vue 2 warnings: ${warnings.join('; ')}`);
    } finally {
      Vue2.config.warnHandler = prevWarn;
    }
  });

  it('normalizes colSpan and rowSpan across React, Vue 3, Vue 2, Svelte, and Angular and compiles TableExpandCell, TableExpandableRow, TableHeader, TableBody, TableFooter, TableLoading, and TableVirtualSpacer', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const compDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../src/components');

    for (const name of [
      'Table',
      'TableHeader',
      'TableBody',
      'TableFooter',
      'TableHeaderRow',
      'TableHeaderCell',
      'TableBodyRow',
      'TableBodyCell',
      'TableExpandCell',
      'TableExpandableRow',
      'TableLoading',
      'TableVirtualSpacer',
    ]) {
      const source = fs.readFileSync(path.join(compDir, `${name}.lite.tsx`), 'utf8');
      const res = await compileMitosis({
        componentName: name,
        source,
        targets: ['react', 'vue3', 'svelte', 'vue2', 'angular'],
        checks: { lint: true, types: false, targets: false },
      });
      assert.strictEqual(res.success, true, `${name} failed compilation: ${JSON.stringify(res.errors)}`);

      if (name === 'TableHeaderCell' || name === 'TableBodyCell') {
        const ngView = res.artifacts.find((a) => a.target === 'angular' && (a.fileName.endsWith('View.ts') || a.fileName.endsWith('.ts'))).code;
        assert.match(ngView, /\[attr\.colspan\]="\(colSpan\) && \(colSpan\) > 1 \? \(colSpan\) : null"/, `${name} Angular must guard colspan`);
        assert.match(ngView, /\[attr\.rowspan\]="\(rowSpan\) && \(rowSpan\) > 1 \? \(rowSpan\) : null"/, `${name} Angular must guard rowspan`);

        const vue3View = res.artifacts.find((a) => a.target === 'vue3' && (a.fileName.endsWith('View.vue') || a.fileName.endsWith('.vue'))).code;
        assert.match(vue3View, /:colspan="\(colSpan\) && \(colSpan\) > 1 \? \(colSpan\) : undefined"/, `${name} Vue 3 must guard colspan`);
        assert.match(vue3View, /:rowspan="\(rowSpan\) && \(rowSpan\) > 1 \? \(rowSpan\) : undefined"/, `${name} Vue 3 must guard rowspan`);

        const svelteView = res.artifacts.find((a) => a.target === 'svelte' && (a.fileName.endsWith('View.svelte') || a.fileName.endsWith('.svelte'))).code;
        assert.match(svelteView, /colspan=\{colSpan && colSpan > 1 \? colSpan : undefined\}/, `${name} Svelte must guard colspan`);
        assert.match(svelteView, /rowspan=\{rowSpan && rowSpan > 1 \? rowSpan : undefined\}/, `${name} Svelte must guard rowspan`);
      }

      if (name === 'TableHeaderCell') {
        const reactCode = res.artifacts.find((a) => a.target === 'react').code;
        assert.ok(reactCode.includes("sortDirection !== 'none'") || reactCode.includes('sortDirection !== "none"'), 'TableHeaderCell must only render sort icon when sortDirection !== none');
      }
    }
  });
});

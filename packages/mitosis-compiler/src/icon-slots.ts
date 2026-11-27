import { appendNamedImport } from './click-outside.js';

/**
 * Icon props (`leftIcon`, `icon`, …) render either the passed component or a named slot. The
 * template conditions Mitosis emits only look at the prop, so a slot-only icon was hidden by
 * `v-if="leftIcon"` / `*ngIf="leftIcon"` and rendered next to the fallback icon under `!leftIcon`.
 * Before the icon placeholders are expanded, every condition that tests an icon prop also counts the slot.
 */
type SlotTarget = 'vue3' | 'vue2' | 'svelte' | 'angular';

const SLOT_REF: Record<SlotTarget, (name: string) => string> = {
  vue3: (n) => `$slots.${n}`,
  vue2: (n) => `$scopedSlots.${n}`,
  svelte: (n) => `$$slots.${n}`,
  angular: (n) => `__hasSlot_${n}`,
};
const PLACEHOLDER: Record<SlotTarget, RegExp> = {
  vue3: /\{\{\s*(icon|[a-zA-Z0-9_]+Icon|content|marker|prefix|suffix)\s*\}\}/g,
  vue2: /\{\{\s*(icon|[a-zA-Z0-9_]+Icon|content|marker|prefix|suffix)\s*\}\}/g,
  svelte: /(?<!=)\{(icon|[a-zA-Z0-9_]+Icon|content|marker|prefix|suffix)\}/g,
  angular: /\{\{\s*(icon|[a-zA-Z0-9_]+Icon|content|marker|prefix|suffix)\s*\}\}/g,
};
const CONDITION: Record<SlotTarget, RegExp> = {
  vue3: /(\sv-(?:else-)?if=")([^"]*)(")/g,
  vue2: /(\sv-(?:else-)?if=")([^"]*)(")/g,
  svelte: /(\{(?:#if|:else if)\s+)([^}]*)(\})/g,
  angular: /(\s\*ngIf=")([^"]*)(")/g,
};

export function collectAngularIconSlots(code: string): string[] {
  return [...new Set([...code.matchAll(PLACEHOLDER.angular)].map((m) => m[1]!))];
}

export interface AngularIconSlotCode {
  dirNames: string[];
  directives: string;
  members: string;
}

export function buildAngularIconSlots(componentName: string, slots: string[]): AngularIconSlotCode {
  const dirNames = slots.map((s) => `${componentName}${s[0]!.toUpperCase()}${s.slice(1)}Slot`);
  const directives = slots
    .map((s, i) => `@Directive({ standalone: false, selector: "[${s}],[slot=${s}]" })\nexport class ${dirNames[i]} {}\n`)
    .join('\n');
  const members = slots
    .map(
      (s, i) => `  @ContentChild(${dirNames[i]}, { read: ElementRef }) __content_${s}?: ElementRef<Element>;
  get __hasSlot_${s}(): boolean {
    const el = this.__content_${s}?.nativeElement;
    return Boolean(el && !(el.childNodes.length > 0 && el.children.length === 0 && el.textContent?.trim() === ""));
  }`
    )
    .join('\n');
  return { dirNames, directives, members };
}

export function countIconSlotsInConditions(code: string, target: SlotTarget): string {
  const names = new Set([...code.matchAll(PLACEHOLDER[target])].map((m) => m[1]!));
  if (names.size === 0) return code;
  const bound =
    target === 'angular'
      ? `(?<![\\w$.'"])(${[...names].join('|')})(?![\\w$(.:'"])`
      : `(?<![\\w$.])(${[...names].join('|')})(?![\\w$(.:])`;
  const ident = new RegExp(bound, 'g');
  return code.replace(CONDITION[target], (_m, open: string, expr: string, close: string) =>
    `${open}${expr.replace(ident, (n) => `(${n} || ${SLOT_REF[target](n)})`)}${close}`
  );
}

export function wireAngularIconSlots(code: string, slots: string[], controllerBacked = false): string {
  if (slots.length === 0) return code;
  const classMatch = code.match(/export\s+default\s+class\s+([A-Za-z0-9_$]+)(?:\s+implements\s+[^{]+)?\s*\{/);
  if (!classMatch || classMatch.index === undefined) return code;
  const insertAt = classMatch.index + classMatch[0].length;
  if (controllerBacked) {
    const viewSlots = slots.map((s) => `\n  __hasSlot_${s} = false;`).join('');
    return `${code.slice(0, insertAt)}${viewSlots}\n${code.slice(insertAt)}`;
  }
  const { dirNames, directives, members } = buildAngularIconSlots(classMatch[1]!, slots);
  let out = `${code.slice(0, insertAt)}\n${members}\n${code.slice(insertAt)}`;
  out = out.replace(/(@Component\(\s*\{)/, `${directives}\n$1`);
  out = out.replace(/(declarations:\s*\[[^\]]+)(\])/, `$1, ${dirNames.join(', ')}$2`);
  out = out.replace(/(exports:\s*\[[^\]]+)(\])/, `$1, ${dirNames.join(', ')}$2`);
  return appendNamedImport(out, '@angular/core', ['Directive', 'ContentChild', 'ElementRef']);
}

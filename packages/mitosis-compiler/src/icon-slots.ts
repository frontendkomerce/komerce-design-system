/**
 * Icon props (`leftIcon`, `icon`, …) render either the passed component or a named slot. The
 * template conditions Mitosis emits only look at the prop, so a slot-only icon was hidden by
 * `v-if="leftIcon"` and rendered next to the fallback icon under `v-if="!leftIcon"`. Before the
 * icon placeholders are expanded, every condition that tests an icon prop also counts the slot.
 */
type SlotTarget = 'vue3' | 'vue2' | 'svelte';

const SLOT_REF: Record<SlotTarget, (name: string) => string> = {
  vue3: (n) => `$slots.${n}`,
  vue2: (n) => `$scopedSlots.${n}`,
  svelte: (n) => `$$slots.${n}`,
};
const PLACEHOLDER: Record<SlotTarget, RegExp> = {
  vue3: /\{\{\s*(icon|[a-zA-Z0-9_]+Icon)\s*\}\}/g,
  vue2: /\{\{\s*(icon|[a-zA-Z0-9_]+Icon)\s*\}\}/g,
  svelte: /(?<!=)\{(icon|[a-zA-Z0-9_]+Icon)\}/g,
};
const CONDITION: Record<SlotTarget, RegExp> = {
  vue3: /(\sv-(?:else-)?if=")([^"]*)(")/g,
  vue2: /(\sv-(?:else-)?if=")([^"]*)(")/g,
  svelte: /(\{(?:#if|:else if)\s+)([^}]*)(\})/g,
};

export function countIconSlotsInConditions(code: string, target: SlotTarget): string {
  const names = new Set([...code.matchAll(PLACEHOLDER[target])].map((m) => m[1]!));
  if (names.size === 0) return code;
  const ident = new RegExp(`(?<![\\w$.])(${[...names].join('|')})(?![\\w$(.:])`, 'g');
  return code.replace(CONDITION[target], (_m, open: string, expr: string, close: string) =>
    `${open}${expr.replace(ident, (n) => `(${n} || ${SLOT_REF[target](n)})`)}${close}`
  );
}

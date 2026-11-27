import { countIconSlotsInConditions } from './icon-slots.js';
import { extractDefaultPropsFromSource } from './adapter-vue3.js';
import { extractPropsInterfaceInfo } from './adapter-svelte.js';
import { findObjectLiteralRange } from './click-outside.js';
import { wireVue2ClickOutside } from './click-outside-class.js';
import { wireVue2AlertDialogTrap } from './focus-trap-wiring.js';
import { wrapVue2AriaBindings } from './vue2-aria.js';

function formatDefaultValue(valText: string): string {
  const trimmed = valText.trim();
  if (trimmed.startsWith('[')) {
    return `() => ${trimmed}`;
  }
  if (trimmed.startsWith('{')) {
    return `() => (${trimmed})`;
  }
  return trimmed;
}

function normalizeFactoryDefaults(propsBody: string): string {
  return propsBody.replace(
    /(\bdefault\s*:\s*)(\[[\s\S]*?\]|\{[\s\S]*?\})(\s*,?\s*)/gm,
    (_full, defPrefix: string, literalPart: string, tail: string) => {
      const trimmed = literalPart.trim();
      if (trimmed.startsWith('[')) {
        return `${defPrefix}() => ${trimmed}${tail}`;
      }
      if (trimmed.startsWith('{')) {
        return `${defPrefix}() => (${trimmed})${tail}`;
      }
      return `${defPrefix}${literalPart}${tail}`;
    }
  );
}

function normalizeVue2ComponentName(code: string): string {
  const exportRange = findObjectLiteralRange(code, /export\s+default\s*\{/);
  if (!exportRange) return code;
  const body = code.slice(exportRange.bodyStart, exportRange.bodyEnd);
  const rewritten = body.replace(
    /^([\t ]*name\s*:\s*)(["'])([^"']+)\2/m,
    (full, prefix: string, quote: string, rawName: string) =>
      rawName.startsWith('kd-') ? full : `${prefix}${quote}kd-${rawName}${quote}`
  );
  return code.slice(0, exportRange.bodyStart) + rewritten + code.slice(exportRange.bodyEnd);
}

function buildBackfilledProps(
  candidateKeys: Set<string>,
  existingKeys: Set<string>,
  sourceDefaults: Map<string, string>
): string {
  const lines: string[] = [];
  for (const key of candidateKeys) {
    if (key === 'children' || existingKeys.has(key)) continue;
    const defaultVal = sourceDefaults.get(key);
    if (defaultVal !== undefined) {
      lines.push(`    ${key}: { default: ${formatDefaultValue(defaultVal)} },`);
    } else {
      lines.push(`    ${key}: { default: undefined },`);
    }
  }
  return lines.length > 0 ? lines.join('\n') + '\n' : '';
}

/** Vue 2 forbids `:key` on `<template v-for>`; move it onto the first child element (unless it already has `:key`). */
function moveTemplateKeysToChildren(template: string): string {
  return template.replace(
    /<template((?:\s[^>]*?)?)\s:key="([^"]*)"([^>]*)>(\s*)<([A-Za-z][\w-]*)([^>]*)/g,
    (full, before: string, key: string, after: string, gap: string, tag: string, childAttrs: string) => {
      if (!/\bv-for=/.test(before + after)) return full;
      const keyAttr = /\s:key=/.test(childAttrs) ? '' : ` :key="${key}"`;
      return `<template${before}${after}>${gap}<${tag}${keyAttr}${childAttrs}`;
    }
  );
}

/** Vue 2 needs one real root element; a root `<template v-if>` (from a root <Show>) becomes a layout-neutral div. */
function ensureSingleRootElement(template: string): string {
  const inner = template.trim();
  const open = inner.match(/^<template(\s[^>]*)>/);
  if (!open || !inner.endsWith('</template>')) return template;
  return `<div style="display: contents"${open[1]}>${inner.slice(open[0].length, -'</template>'.length)}</div>`;
}

/**
 * Vue 2 only treats `(args) => ...` as a handler function; `async (args) => ...` is wrapped as a statement
 * and never invoked. Generated handlers never await, so the `async` is dropped.
 */
function unwrapAsyncHandlers(template: string): string {
  return template.replace(/((?:@|v-on:)[\w.:-]+=["']\s*)async\s+(?=\(|[\w$]+\s*=>)/g, '$1');
}

function normalizeVue2Template(code: string): string {
  const start = code.indexOf('<template>');
  const end = code.lastIndexOf('</template>');
  if (start !== 0 || end < 0) return code;
  const body = code
    .slice('<template>'.length, end)
    .replace(/(?<=[\s<])@focus="/g, '@focusin="')
    .replace(/(?<=[\s<])@blur="/g, '@focusout="')
    .replace(/<(?:th|td)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g, (tag) =>
      tag
        .replace(/:colSpan="([^"]*)"/g, ':colspan="($1) && ($1) > 1 ? ($1) : undefined"')
        .replace(/:rowSpan="([^"]*)"/g, ':rowspan="($1) && ($1) > 1 ? ($1) : undefined"')
    );
  return `<template>\n${ensureSingleRootElement(moveTemplateKeysToChildren(unwrapAsyncHandlers(body)))}\n${code.slice(end)}`;
}

/** Rewrites Vue 3 `unmounted()` lifecycle hook in `export default { ... }` to Vue 2 `beforeDestroy()`. */
function rewriteVue2LifecycleHooks(code: string): string {
  const exportRange = findObjectLiteralRange(code, /export\s+default\s*\{/);
  if (!exportRange) return code;

  const body = code.slice(exportRange.bodyStart, exportRange.bodyEnd);
  let depth = 0;
  let out = '';
  let i = 0;

  while (i < body.length) {
    const ch = body[i]!;
    if (depth === 0 && body.startsWith('unmounted', i)) {
      const prev = i === 0 ? '' : body[i - 1]!;
      const rest = body.slice(i + 'unmounted'.length);
      if ((prev === '' || /[\s,;]/.test(prev)) && /^\s*\(\s*\)\s*\{/.test(rest)) {
        out += 'beforeDestroy';
        i += 'unmounted'.length;
        continue;
      }
    }
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    out += ch;
    i++;
  }

  return code.slice(0, exportRange.bodyStart) + out + code.slice(exportRange.bodyEnd);
}

/**
 * Vue 2 Target Framework Adapter (`adapter-vue2.ts`)
 * 1. Backfills missing props from source `<Name>Props` and `useDefaultProps` into `props: { ... }`
 *    for components where props are passed as whole objects to headless helpers (e.g. `getTableState(props)`).
 * 2. Normalizes array and object literal defaults into factory functions `default: () => [...]`
 *    as required by Vue 2 Options API.
 * 3. Provides a reactive `props` getter in `computed: { props() { return this; } }`
 *    when `props` is referenced in templates or methods.
 * 4. Fixes Vue 2-only template limits: no `:key` on `<template v-for>`, a single root element, and
 *    handler expressions Vue 2 can invoke (no `async` arrow prefix).
 * 5. Rewrites Vue 3 `unmounted()` lifecycle hook to Vue 2 `beforeDestroy()`.
 */
export function adaptVue2Output(rawCode: string, source?: string): string {
  if (!rawCode) return rawCode;

  let code = normalizeVue2Template(
    countIconSlotsInConditions(rawCode, 'vue2').replace(
      /\{\{\s*(icon|[a-zA-Z0-9_]+Icon)\s*\}\}/g,
      '<component :is="$1" v-if="$1" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="$1" />'
    ).replace(
      /\{\{\s*(content|marker|prefix|suffix)\s*\}\}/g,
      '<slot name="$1">{{ $1 }}</slot>'
    )
  ).replace(
    /(export\s+interface\s+\w+Props\s*\{)([\s\S]*?)(\})/m,
    (full, open: string, body: string, close: string) => {
      const stripped = body.replace(/^\s*children\s*\?\s*:\s*any\s*;?\s*$/gm, '');
      return stripped.trim().length > 0 ? `${open}${stripped}${close}` : full;
    }
  );
  const ifaceInfo = source ? extractPropsInterfaceInfo(source) : null;
  const sourceDefaults = extractDefaultPropsFromSource(source);

  const candidateKeys = new Set<string>([
    ...(ifaceInfo?.keys || []),
    ...sourceDefaults.keys(),
  ]);

  const propsRange = findObjectLiteralRange(code, /\bprops\s*:\s*\{/);
  if (propsRange) {
    const existingBody = code.slice(propsRange.bodyStart, propsRange.bodyEnd);
    const existingKeys = new Set<string>();
    for (const m of existingBody.matchAll(/(?:^|[,{\s])\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:\s*\{/g)) {
      existingKeys.add(m[1]!);
    }

    const additions = buildBackfilledProps(candidateKeys, existingKeys, sourceDefaults);
    const trimmedBody = existingBody.trimEnd();
    const needsComma = trimmedBody.length > 0 && !trimmedBody.endsWith(',');
    const joinedBody = additions
      ? `${trimmedBody}${needsComma ? ',' : ''}\n${additions}`
      : existingBody;
    const normalizedBody = normalizeFactoryDefaults(joinedBody);
    code = code.slice(0, propsRange.bodyStart) + normalizedBody + code.slice(propsRange.bodyEnd);
  } else if (candidateKeys.size > 0) {
    const additions = buildBackfilledProps(candidateKeys, new Set(), sourceDefaults);
    if (additions) {
      const propsBlock = `\n  props: {\n${additions}  },\n`;
      if (code.includes('data() {')) {
        code = code.replace('data() {', `${propsBlock}  data() {`);
      } else {
        code = code.replace(/(export\s+default\s*\{[\s\S]*?name\s*:\s*["'][^"']+["']\s*,)/, `$1${propsBlock}`);
      }
    }
  }

  // Ensure computed: { props() { return this; } } exists if props is referenced
  if (/\bprops\b/.test(code) && !/props\s*\(\s*\)/.test(code)) {
    const computedBlock = `\n  computed: {\n    props() {\n      return this;\n    },\n  },\n`;
    if (code.includes('data() {')) {
      code = code.replace('data() {', `${computedBlock}  data() {`);
    }
  }

  return wrapVue2AriaBindings(wireVue2AlertDialogTrap(wireVue2ClickOutside(rewriteVue2LifecycleHooks(normalizeVue2ComponentName(code)))));
}

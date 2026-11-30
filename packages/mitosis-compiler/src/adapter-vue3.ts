import { countIconSlotsInConditions } from './icon-slots.js';
import ts from 'typescript';
import { fixVue3ComputedRefs } from './vue3-computed.js';
import { appendNamedImport, wireVue3ClickOutside } from './click-outside.js';

export function extractDefaultPropsFromSource(source?: string): Map<string, string> {
  const defaults = new Map<string, string>();
  if (!source) return defaults;
  const sf = ts.createSourceFile('comp.lite.tsx', source, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'useDefaultProps' &&
      node.arguments.length > 0
    ) {
      const arg = node.arguments[0]!;
      if (ts.isObjectLiteralExpression(arg)) {
        for (const prop of arg.properties) {
          if (ts.isPropertyAssignment(prop) && (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name))) {
            defaults.set(prop.name.text, prop.initializer.getText(sf));
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return defaults;
}

function injectVue3UseId(code: string): string {
  const staticIdRe = /^(\s*id\s*:\s*)(["'][^"']+["'])(\s*,?\s*)$/m;
  const withDefaultsRe = /(withDefaults\(\s*defineProps<[\s\S]*?>\(\)\s*,\s*\{[\s\S]*?\}\s*\)\s*;?)/m;
  const wdMatch = code.match(withDefaultsRe);
  const ifaceMatch = code.match(/export\s+interface\s+\w+Props\s*\{[\s\S]*?\n\}/);
  if (!wdMatch || !ifaceMatch || !/\bid\?\s*:/.test(ifaceMatch[0])) return code;

  const updatedWd = wdMatch[1]!.replace(staticIdRe, '$1""$3');
  let out = code.replace(
    wdMatch[1]!,
    `${updatedWd}\nconst __autoId = useId();\nconst __resolvedId = computed(() => (props.id && String(props.id).trim() !== '' ? props.id : __autoId));`
  );
  out = appendNamedImport(out, 'vue', ['useId', 'computed'], /(<script\s+setup[^>]*>\s*\n)/);

  const scriptIdx = out.indexOf('<script');
  if (scriptIdx === -1) return out;
  const templatePart = out.slice(0, scriptIdx)
    .replace(/:(id|for)="id"/g, ':$1="__resolvedId"')
    .replace(/\bid\s*\+\s*'-(hint|listbox)'/g, "__resolvedId + '-$1'")
    .replace(/\bid:\s*id\s*\|\|\s*['"][^'"]+['"]/g, 'id: __resolvedId')
    .replace(/\bid:\s*id(?=\s*[,}])/g, 'id: __resolvedId');

  return `${templatePart}${out.slice(scriptIdx)}`;
}

function wireVue3Dialog(code: string): string {
  if (!/\bexport\s+interface\s+DialogProps\b/.test(code)) return code;
  let out = appendNamedImport(code, 'vue', ['ref', 'watch', 'onBeforeUnmount'], /(<script\s+setup[^>]*>\s*\n)/);
  out = appendNamedImport(out, './utils', ['createFocusTrap', 'openModalLayer', 'syncDialogAria']);

  const hookBlock = `const __dialogRef = ref<HTMLElement | null>(null);
let __cleanupFocusTrap: (() => void) | null = null;
watch(
  [() => props.open, __dialogRef],
  ([isOpen, el]) => {
    if (__cleanupFocusTrap) {
      __cleanupFocusTrap();
      __cleanupFocusTrap = null;
    }
    if (isOpen && el) {
      syncDialogAria(el, props.id);
      const stopLayer = props.inline ? () => {} : openModalLayer(el.closest('[data-modal-layer]') as HTMLElement | null, { portal: false, lockScroll: props.lockScroll !== false });
      const stopTrap = createFocusTrap(el);
      __cleanupFocusTrap = () => {
        stopLayer();
        stopTrap();
      };
    }
  },
  { flush: 'post' }
);
onBeforeUnmount(() => {
  if (__cleanupFocusTrap) {
    __cleanupFocusTrap();
    __cleanupFocusTrap = null;
  }
});
`;
  out = out.replace(/(<\/script>)/, `${hookBlock}$1`);
  out = out.replace(/(<div\b[^>]*?)(\s+aria-modal="true")/, '$1 ref="__dialogRef"$2');
  out = out.replace(
    /(<template v-if="open">\s*\n)/,
    '$1    <Teleport to="body" :disabled="inline">\n'
  );
  out = out.replace(
    /(\n\s*<\/template>\s*\n<\/template>)/,
    '\n    </Teleport>$1'
  );
  return out;
}

/**
 * Vue 3 Target Framework Adapter (`adapter-vue3.ts`)
 * 1. Fixes chained computed ref unwrapping and useSlots() via `fixVue3ComputedRefs`.
 * 2. Backfills any `useDefaultProps` entries dropped by Mitosis when props are passed as a whole object.
 * 3. Wraps array and object literal defaults inside `withDefaults(defineProps<...>(), { ... })`
 *    into factory functions `() => [...]` / `() => ({...})` as required by Vue 3 + TypeScript.
 * 4. Injects `useId()` fallback for omitted/empty `props.id`.
 * 5. Wires `AlertDialog` (Teleport + `createFocusTrap`) and click-outside dismissal (`InputDropdown`, `DatePicker`, `TimePicker`).
 */
export function adaptVue3Output(rawCode: string, source?: string): string {
  const fixedComputed = fixVue3ComputedRefs(rawCode);
  const sourceDefaults = extractDefaultPropsFromSource(source);

  let code = countIconSlotsInConditions(fixedComputed, 'vue3')
    .replace(/(?<=[\s<])@focus="/g, '@focusin="')
    .replace(/(?<=[\s<])@blur="/g, '@focusout="')
    .replace(/<(?:th|td)\b(?:[^>"']|"[^"]*"|'[^']*')*>/g, (tag) =>
      tag
        .replace(/:colSpan="([^"]*)"/g, ':colspan="($1) && ($1) > 1 ? ($1) : undefined"')
        .replace(/:rowSpan="([^"]*)"/g, ':rowspan="($1) && ($1) > 1 ? ($1) : undefined"')
    )
    .replace(
      /\{\{\s*(icon|[a-zA-Z0-9_]+Icon)\s*\}\}/g,
      '<component :is="$1" v-if="$1" class="kd:h-4 kd:w-4 kd:shrink-0" /><slot v-else name="$1" />'
    )
    .replace(
      /\{\{\s*(content|marker|prefix|suffix)\s*\}\}/g,
      '<slot name="$1">{{ $1 }}</slot>'
    )
    .replace(
      /\{\{\s*content\s*\}\}/g,
      '<slot name="content">{{ content }}</slot>'
    )
    .replace(
      /(<template>[\s\S]*<\/template>)/,
      (tpl) => tpl.replace(/\b(e|event)\.target\.value\b/g, '($1.target as HTMLInputElement).value')
    )
    .replace(
      /(export\s+interface\s+\w+Props\s*\{)([\s\S]*?)(\})/m,
      (full, open: string, body: string, close: string) => {
        const stripped = body.replace(/^\s*children\s*\?\s*:\s*any\s*;?\s*$/gm, '');
        return stripped.trim().length > 0 ? `${open}${stripped}${close}` : full;
      }
    );

  code = code.replace(
    /(withDefaults\(\s*defineProps<[\s\S]*?>\(\)\s*,\s*\{)([\s\S]*?)(\}\s*\))/m,
    (_full, prefix: string, body: string, suffix: string) => {
      const cleanedBody = body.replace(/^\s*children\s*:\s*undefined\s*,?\s*$/gm, '');
      const existingKeys = new Set<string>();
      for (const m of cleanedBody.matchAll(/^\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/gm)) {
        existingKeys.add(m[1]!);
      }
      let augmentedBody = cleanedBody;
      for (const [key, valText] of sourceDefaults.entries()) {
        if (!existingKeys.has(key) && key !== 'children') {
          const trimmedBody = augmentedBody.trimEnd();
          const needsComma = trimmedBody.length > 0 && !trimmedBody.endsWith(',');
          augmentedBody = `${trimmedBody}${needsComma ? ',' : ''}\n  ${key}: ${valText},\n`;
        }
      }
      const normalizedBody = augmentedBody.replace(
        /^(\s*[a-zA-Z_$][a-zA-Z0-9_$]*\s*:\s*)(\[[\s\S]*?\]|\{[\s\S]*?\})(\s*,?\s*)$/gm,
        (_m, keyPart: string, literalPart: string, tail: string) => {
          const trimmed = literalPart.trim();
          if (trimmed.startsWith('[')) {
            return `${keyPart}() => ${trimmed}${tail}`;
          }
          if (trimmed.startsWith('{')) {
            return `${keyPart}() => (${trimmed})${tail}`;
          }
          return `${keyPart}${literalPart}${tail}`;
        }
      );
      return `${prefix}${normalizedBody}${suffix}`;
    }
  );

  if (/<slot\b/.test(code) && !/\bdefineSlots\b/.test(code)) {
    const slotNames = new Set<string>(['default']);
    for (const m of code.matchAll(/<slot\s+[^>]*name=["']([a-zA-Z0-9_-]+)["']/g)) {
      slotNames.add(m[1]!);
    }
    const slotEntries = [...slotNames].map((s) => `${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(s) ? s : `'${s}'`}?: () => any`).join('; ');
    code = code.replace(/<\/script>\s*$/, `defineSlots<{ ${slotEntries} }>();\n</script>`);
  }

  code = injectVue3UseId(code);
  code = wireVue3Dialog(code);
  code = wireVue3ClickOutside(code);

  return code;
}

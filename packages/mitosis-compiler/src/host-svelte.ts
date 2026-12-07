import type { PropsInterfaceInfo } from './adapter-svelte.js';
import { controllerSpecName } from './controller-spec.js';

/** Svelte controller host: owns controller state and renders `<Name>View` with resolved props. */
export function collectNamedSlots(viewCode: string): string[] {
  return [...new Set([...viewCode.matchAll(/<slot\s+name="([A-Za-z][\w-]*)"/g)].map((m) => m[1]!))];
}

export function renameSvelteView(code: string, namedSlots: string[]): string {
  let out = code;
  if (namedSlots.length > 0) {
    const slotExports = namedSlots
      .filter((s) => /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(s))
      .map((s) => `  export let __hasSlot_${s}: boolean | undefined = undefined;`)
      .join('\n');
    out = out.replace(/(interface\s+\$\$Slots\s*\{[\s\S]*?\})/, `$1\n${slotExports}`);
    for (const s of namedSlots) {
      out = out.split(`$$slots.${s}`).join(`(__hasSlot_${s} !== false && $$slots.${s})`);
    }
  }
  if (!out.includes('__kdElAction')) out = wireRootElementAction(out);
  return out;
}

const SVELTE_BLOCK_RE = /<(script|style)\b([^>]*)>[\s\S]*?<\/\1>/g;

/**
 * Hands the view's root element to the host through `__onKdEl`. The prop must live in the instance
 * script (a module script's `export let` is a module export, not a prop) and the action must sit on
 * the first markup element, never on a `<script>` or `<style>` tag.
 */
function wireRootElementAction(code: string): string {
  const blocks = [...code.matchAll(SVELTE_BLOCK_RE)].map((m) => ({
    start: m.index!,
    end: m.index! + m[0].length,
    isInstanceScript: m[1] === 'script' && !/context=["']module["']|\bmodule\b/.test(m[2]!),
  }));
  const instance = blocks.find((b) => b.isInstanceScript);
  const tagRe = /<([a-z][a-z0-9-]*)(\b[^>]*?)(\/?>)/g;
  let rootTag: RegExpExecArray | null = null;
  for (let m = tagRe.exec(code); m; m = tagRe.exec(code)) {
    const at = m.index;
    if (!blocks.some((b) => at >= b.start && at < b.end)) {
      rootTag = m;
      break;
    }
  }
  if (!instance || !rootTag) return code;
  const helper = `\n  export let __onKdEl: ((el: HTMLElement | null) => void) | undefined = undefined;\n  function __kdElAction(node: HTMLElement) {\n    __onKdEl?.(node);\n    return { destroy() { __onKdEl?.(null); } };\n  }\n`;
  const closeAt = instance.end - '</script>'.length;
  const [whole, tag, attrs, close] = rootTag;
  const wiredTag = `<${tag} use:__kdElAction${attrs}${close}`;
  // Edit the later position first so the earlier index stays valid.
  return rootTag.index > closeAt
    ? code.slice(0, closeAt) + helper + code.slice(closeAt, rootTag.index) + wiredTag + code.slice(rootTag.index + whole.length)
    : code.slice(0, rootTag.index) + wiredTag + code.slice(rootTag.index + whole.length, closeAt) + helper + code.slice(closeAt);
}

export function buildSvelteHost(componentName: string, namedSlots: string[], hasId: boolean, info?: PropsInterfaceInfo): string {
  const forwards = namedSlots
    .map((slot) => `<svelte:fragment slot="${slot}"><slot name="${slot}" /></svelte:fragment>`)
    .join('');
  const slotPresenceProps = namedSlots.map((slot) => ` __hasSlot_${slot}={Boolean($$slots.${slot})}`).join('');
  const ifaceName = info?.interfaceName ?? `${componentName}Props`;
  const typeImports = info?.utilsTypeImports ?? [];
  const moduleImport = typeImports.length ? `  import type { ${typeImports.join(', ')} } from './utils';\n  export type { ${typeImports.join(', ')} };\n\n` : '';
  const rawDecl = info?.declarationBlock ?? `export interface ${ifaceName} {\n  [key: string]: any;\n}`;
  const indentedDecl = rawDecl
    .split('\n')
    .map((line) => (line ? `  ${line}` : ''))
    .join('\n');
  const slotNames = ['default', ...namedSlots];
  const slotLines = slotNames
    .map((s) => `    ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(s) ? s : `'${s}'`}: Record<string, never>;`)
    .join('\n');
  return `<script context="module" lang="ts">
${moduleImport}${indentedDecl}
</script>

<script lang="ts">
  import View from './${componentName}View.svelte';
  import { afterUpdate, ${hasId ? 'getContext, ' : ''}onDestroy, onMount, tick } from 'svelte';
  import { bindControllerProps, ${hasId ? 'createInstanceId, ' : ''}disposeController, ${hasId ? 'KD_ID_SCOPE, ' : ''}syncControllerEffects, ${controllerSpecName(componentName)} } from './utils';

  type $$Props = ${ifaceName};
  interface $$Slots {
${slotLines}
  }

  let ctrlState: Record<string, any> = {};
  let rootEl: HTMLElement | null = null;
${hasId ? `  const autoId = createInstanceId('kd-${componentName.toLowerCase()}', getContext(KD_ID_SCOPE));\n` : ''}  const setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
    ctrlState = updater(ctrlState);
  };
  $: raw = withAutoId(Object.fromEntries(Object.entries($$props).filter(([key, value]) => !key.startsWith('$$') && value !== undefined)));
  function withAutoId(props: any): any {
    return ${hasId ? '!props.id ? { ...props, id: autoId } : props' : 'props'};
  }
  $: resolved = bindControllerProps(raw, ctrlState, setCtrlState, ${controllerSpecName(componentName)});
  const handleKdEl = (el: HTMLElement | null) => {
    rootEl = el;
    syncControllerEffects(rootEl, raw, resolved, ctrlState, setCtrlState, ${controllerSpecName(componentName)});
  };
  onMount(() => syncControllerEffects(rootEl, raw, resolved, ctrlState, setCtrlState, ${controllerSpecName(componentName)}));
  // The View's DOM (e.g. an {#if open} popover) commits after this host's afterUpdate, so effects that
  // look up parts of the view (floating, focus return) wait for the flush.
  afterUpdate(() => { void tick().then(() => syncControllerEffects(rootEl, raw, resolved, ctrlState, setCtrlState, ${controllerSpecName(componentName)})); });
  onDestroy(() => disposeController(ctrlState, ${controllerSpecName(componentName)}));
</script>

{#if $$slots.default}
  <View {...resolved} __onKdEl={handleKdEl}${slotPresenceProps}><slot />${forwards}</View>
{:else}
  <View {...resolved} __onKdEl={handleKdEl}${slotPresenceProps}>${forwards}</View>
{/if}
`;
}

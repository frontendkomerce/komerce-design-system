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
  const scriptCloseIdx = out.indexOf('</script>');
  if (scriptCloseIdx !== -1 && !out.includes('__kdElAction')) {
    const helper = `\n  export let __onKdEl: ((el: HTMLElement | null) => void) | undefined = undefined;\n  function __kdElAction(node: HTMLElement) {\n    __onKdEl?.(node);\n    return { destroy() { __onKdEl?.(null); } };\n  }\n`;
    const head = out.slice(0, scriptCloseIdx) + helper + '</script>';
    const tpl = out.slice(scriptCloseIdx + '</script>'.length);
    const wiredTpl = tpl.replace(/<([a-z][a-z0-9-]*)(\b[^>]*?)(\/?>)/, '<$1 use:__kdElAction$2$3');
    out = head + wiredTpl;
  }
  return out;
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
  import { afterUpdate, ${hasId ? 'getContext, ' : ''}onDestroy, onMount } from 'svelte';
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
  afterUpdate(() => syncControllerEffects(rootEl, raw, resolved, ctrlState, setCtrlState, ${controllerSpecName(componentName)}));
  onDestroy(() => disposeController(ctrlState, ${controllerSpecName(componentName)}));
</script>

{#if $$slots.default}
  <View {...resolved} __onKdEl={handleKdEl}${slotPresenceProps}><slot />${forwards}</View>
{:else}
  <View {...resolved} __onKdEl={handleKdEl}${slotPresenceProps}>${forwards}</View>
{/if}
`;
}

import type { PropsInterfaceInfo } from './adapter-svelte.js';
import { controllerSpecName } from './controller-spec.js';

/** Svelte controller host: owns controller state and renders `<Name>View` with resolved props. */
export function collectNamedSlots(viewCode: string): string[] {
  return [...new Set([...viewCode.matchAll(/<slot\s+name="([A-Za-z][\w-]*)"/g)].map((m) => m[1]!))];
}

export function buildSvelteHost(componentName: string, namedSlots: string[], hasId: boolean, info?: PropsInterfaceInfo): string {
  const forwards = namedSlots
    .map((slot) => `<svelte:fragment slot="${slot}"><slot name="${slot}" /></svelte:fragment>`)
    .join('');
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
  import { onDestroy } from 'svelte';
  import { bindControllerProps, createInstanceId, disposeController, ${controllerSpecName(componentName)} } from './utils';

  type $$Props = ${ifaceName};
  interface $$Slots {
${slotLines}
  }

  let ctrlState: Record<string, any> = {};
  const autoId = createInstanceId('kd-${componentName.toLowerCase()}');
  const setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
    ctrlState = updater(ctrlState);
  };
  $: raw = withAutoId(Object.fromEntries(Object.entries($$props).filter(([key, value]) => !key.startsWith('$$') && value !== undefined)));
  function withAutoId(props: any): any {
    return ${hasId ? '!props.id ? { ...props, id: autoId } : props' : 'props'};
  }
  $: resolved = bindControllerProps(raw, ctrlState, setCtrlState, ${controllerSpecName(componentName)});
  onDestroy(() => disposeController(ctrlState, ${controllerSpecName(componentName)}));
</script>

{#if $$slots.default}
  <View {...resolved}><slot />${forwards}</View>
{:else}
  <View {...resolved}>${forwards}</View>
{/if}
`;
}

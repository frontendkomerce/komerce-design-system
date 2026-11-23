import { controllerSpecName } from './controller-spec.js';

/** Svelte controller host: owns controller state and renders `<Name>View` with resolved props. */
export function collectNamedSlots(viewCode: string): string[] {
  return [...new Set([...viewCode.matchAll(/<slot\s+name="([A-Za-z][\w-]*)"/g)].map((m) => m[1]!))];
}

export function buildSvelteHost(componentName: string, namedSlots: string[], hasId: boolean): string {
  const forwards = namedSlots
    .map((slot) => `<svelte:fragment slot="${slot}"><slot name="${slot}" /></svelte:fragment>`)
    .join('');
  return `<script lang="ts">
  import View from './${componentName}View.svelte';
  import { onDestroy } from 'svelte';
  import { bindControllerProps, createInstanceId, disposeController, ${controllerSpecName(componentName)} } from './utils';

  let ctrlState: Record<string, any> = {};
  const autoId = createInstanceId('kd-${componentName.toLowerCase()}');
  const setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
    ctrlState = updater(ctrlState);
  };
  $: raw = withAutoId(Object.fromEntries(Object.entries($$props).filter(([key, value]) => !key.startsWith('$$') && value !== undefined)));
  function withAutoId(props: Record<string, any>) {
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

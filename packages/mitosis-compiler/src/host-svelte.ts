import { controllerSpecName } from './controller-spec.js';

/** Svelte controller host: owns controller state and renders `<Name>View` with resolved props. */
export function collectNamedSlots(viewCode: string): string[] {
  return [...new Set([...viewCode.matchAll(/<slot\s+name="([A-Za-z][\w-]*)"/g)].map((m) => m[1]!))];
}

export function buildSvelteHost(componentName: string, namedSlots: string[]): string {
  const forwards = namedSlots
    .map((slot) => `<svelte:fragment slot="${slot}"><slot name="${slot}" /></svelte:fragment>`)
    .join('');
  return `<script lang="ts">
  import View from './${componentName}View.svelte';
  import { bindControllerProps, ${controllerSpecName(componentName)} } from './utils';

  let ctrlState: Record<string, any> = {};
  const setCtrlState = (updater: (prev: Record<string, any>) => Record<string, any>) => {
    ctrlState = updater(ctrlState);
  };
  $: raw = Object.fromEntries(Object.entries($$props).filter(([key, value]) => !key.startsWith('$$') && value !== undefined));
  $: resolved = bindControllerProps(raw, ctrlState, setCtrlState, ${controllerSpecName(componentName)});
</script>

{#if $$slots.default}
  <View {...resolved}><slot />${forwards}</View>
{:else}
  <View {...resolved}>${forwards}</View>
{/if}
`;
}

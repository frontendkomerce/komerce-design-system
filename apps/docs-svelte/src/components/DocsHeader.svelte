<script lang="ts">
  import { InputDropdown, InputDropdownItem } from '@komerce-design/svelte';
  import { FRAMEWORKS } from '../lib/router';

  let { subpath = '', onNavigate }: { subpath?: string; onNavigate?: (href: string, e: MouseEvent) => void } = $props();
  const fw = 'svelte';
  const currentLabel = FRAMEWORKS.find((item) => item.id === fw)?.label ?? fw;

  function attachTestId(node: HTMLElement) {
    const root = node.querySelector('[data-kd]');
    if (root) root.setAttribute('data-testid', 'fw-select');
  }

  function handleFrameworkChange(targetFw: string) {
    if (!targetFw || targetFw === fw) return;
    const targetHref = subpath ? `/${targetFw}/${subpath}` : `/${targetFw}/`;
    window.location.assign(targetHref);
  }
</script>

<header
  data-testid="docs-header"
  class="kd:sticky kd:top-0 kd:z-10 kd:border-b kd:border-border-default kd:bg-background-default kd:px-6 kd:py-3"
>
  <div class="kd:mx-auto kd:flex kd:max-w-6xl kd:items-center kd:justify-between kd:gap-4">
    <div class="kd:flex kd:items-center kd:gap-3">
      <a
        href="/svelte/"
        onclick={(e) => onNavigate?.('/svelte/', e)}
        class="kd:text-base kd:font-bold kd:text-foreground-default kd:no-underline"
      >
        Komerce Design System
      </a>
      <div use:attachTestId class="kd:w-40">
        <InputDropdown
          id="fw-select"
          {...({ 'data-testid': 'fw-select' } as Record<string, string>)}
          value={fw}
          displayValue={currentLabel}
          label="Pilih Framework"
          showLabel={false}
          showSearch={false}
          className="kd:w-40"
          onValueChange={handleFrameworkChange}
        >
          {#each FRAMEWORKS as item (item.id)}
            <InputDropdownItem value={item.id} selected={item.id === fw}>
              {item.label}
            </InputDropdownItem>
          {/each}
        </InputDropdown>
      </div>
    </div>
  </div>
</header>

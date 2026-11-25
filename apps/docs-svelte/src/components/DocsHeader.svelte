<script lang="ts">
  import { Badge } from '@komerce-design/svelte';
  import { FRAMEWORKS } from '../lib/router';

  let { subpath = '', onNavigate }: { subpath?: string; onNavigate?: (href: string, e: MouseEvent) => void } = $props();
  const fw = 'svelte';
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
      <Badge variant="secondary">
        <span data-testid="active-framework-badge">{fw}</span>
      </Badge>
    </div>

    <nav aria-label="Pilih Framework" data-testid="fw-toggle" class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
      {#each FRAMEWORKS as item (item.id)}
        <a
          href={'/' + item.id + '/' + (subpath || '')}
          data-testid={'fw-link-' + item.id}
          data-framework={item.id}
          data-active={item.id === fw ? 'true' : 'false'}
          aria-current={item.id === fw ? 'page' : undefined}
          class={item.id === fw
            ? 'kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
            : 'kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-1.5 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'}
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>
</header>

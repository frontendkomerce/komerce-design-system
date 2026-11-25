<script lang="ts">
  import { Divider } from '@komerce-design/svelte';
  import type { DocsIndexEntry } from 'virtual:docs-content';
  import { slugifyId } from '../lib/router';

  let {
    items = [],
    activeSlug = null,
    onNavigate,
  }: {
    items: DocsIndexEntry[];
    activeSlug: string | null;
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();

  let grouped = $derived.by(() => {
    const sorted = [...items].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    const map = new Map<string, DocsIndexEntry[]>();
    for (const entry of sorted) {
      const fam = entry.family || 'Komponen';
      const list = map.get(fam) || [];
      list.push(entry);
      map.set(fam, list);
    }
    return Array.from(map.entries()).map(([family, entries]) => ({ family, entries }));
  });
</script>

<nav
  data-testid="docs-sidebar"
  aria-label="Navigasi Komponen"
  class="kd:border-r kd:border-border-default kd:bg-background-default kd:p-4"
>
  <div class="kd:mb-3">
    <a
      href="/svelte/"
      data-testid="sidebar-home-link"
      onclick={(e) => onNavigate?.('/svelte/', e)}
      class={activeSlug === null
        ? 'kd:block kd:rounded-kd-md kd:bg-secondary-default kd:px-3 kd:py-2 kd:text-xs kd:font-semibold kd:text-foreground-default kd:no-underline'
        : 'kd:block kd:rounded-kd-md kd:px-3 kd:py-2 kd:text-xs kd:font-medium kd:text-foreground-muted kd:no-underline kd:hover:bg-background-muted'}
    >
      Beranda
    </a>
  </div>

  <Divider orientation="horizontal" />

  {#each grouped as group (group.family)}
    <div data-testid={'sidebar-family-' + slugifyId(group.family)} class="kd:mt-4">
      <div class="kd:mb-1.5 kd:px-3 kd:text-xs kd:font-semibold kd:text-foreground-muted">
        {group.family}
      </div>
      <div class="kd:flex kd:flex-col kd:gap-1">
        {#each group.entries as item (item.slug)}
          <a
            href={'/svelte/components/' + item.slug}
            data-testid={'sidebar-link-' + item.slug}
            data-active={activeSlug === item.slug ? 'true' : 'false'}
            aria-current={activeSlug === item.slug ? 'page' : undefined}
            onclick={(e) => onNavigate?.('/svelte/components/' + item.slug, e)}
            class={activeSlug === item.slug
              ? 'kd:block kd:rounded-kd-md kd:bg-primary-default kd:px-3 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline'
              : 'kd:block kd:rounded-kd-md kd:px-3 kd:py-2 kd:text-xs kd:font-medium kd:text-foreground-default kd:no-underline kd:hover:bg-background-muted'}
          >
            {item.title}
          </a>
        {/each}
      </div>
    </div>
  {/each}
</nav>

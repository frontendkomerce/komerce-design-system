<script lang="ts">
  import { Divider } from '@km-design-system/svelte';
  import { groupSidebarItems, withDocsBase } from '@km-design-system/docs-content/shell';
  import type { DocsIndexEntry } from 'virtual:docs-content';

  let {
    items = [],
    activeSlug = null,
    onNavigate,
  }: {
    items: DocsIndexEntry[];
    activeSlug: string | null;
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();

  let grouped = $derived(groupSidebarItems(items));
</script>

<nav
  data-testid="docs-sidebar"
  aria-label="Navigasi Komponen"
  class="docs-sidebar"
>
  <div class="docs-sidebar-home">
    <a
      href={withDocsBase('/svelte/')}
      data-testid="sidebar-home-link"
      onclick={(e) => onNavigate?.(withDocsBase('/svelte/'), e)}
      class={activeSlug === null
        ? 'docs-nav-link docs-nav-link--home-active'
        : 'docs-nav-link docs-nav-link--muted'}
    >
      Beranda
    </a>
  </div>

  <Divider orientation="horizontal" />

  {#each grouped as group (group.family)}
    <div data-testid={'sidebar-family-' + group.familySlug} class="docs-sidebar-family">
      <div class="docs-sidebar-family-title">{group.family}</div>
      <div class="docs-sidebar-list">
        {#each group.entries as item (item.slug)}
          <a
            href={withDocsBase('/svelte/components/' + item.slug)}
            data-testid={'sidebar-link-' + item.slug}
            data-active={activeSlug === item.slug ? 'true' : 'false'}
            aria-current={activeSlug === item.slug ? 'page' : undefined}
            onclick={(e) => onNavigate?.(withDocsBase('/svelte/components/' + item.slug), e)}
            class={activeSlug === item.slug ? 'docs-nav-link docs-nav-link--active' : 'docs-nav-link'}
          >
            {item.title}
          </a>
        {/each}
      </div>
    </div>
  {/each}
</nav>

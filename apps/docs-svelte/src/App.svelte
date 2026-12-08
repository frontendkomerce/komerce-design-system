<script lang="ts">
  import { onMount } from 'svelte';
  import { isFrameworkHref, isSpaNavigationEvent } from '@km-design-system/docs-content/shell';
  import { DOCS_INDEX, DOCS_PAGES } from 'virtual:docs-content';
  import { SCENARIO_MAP, parseRoute } from './lib/router';
  import DocsHeader from './components/DocsHeader.svelte';
  import DocsSidebar from './components/DocsSidebar.svelte';
  import DocsHome from './components/DocsHome.svelte';
  import DocBlocks from './components/DocBlocks.svelte';

  let pathname = $state(window.location.pathname);
  let route = $derived(parseRoute(pathname));

  onMount(() => {
    const onPopState = () => {
      pathname = window.location.pathname;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  });

  function handleNavigate(href: string, event: MouseEvent) {
    if (!isSpaNavigationEvent(event)) {
      return;
    }
    if (isFrameworkHref('svelte', href)) {
      event.preventDefault();
      window.history.pushState({}, '', href);
      pathname = window.location.pathname;
      window.scrollTo(0, 0);
    }
  }
</script>

{#if route.mode === 'fullscreen'}
  <div data-testid="fullscreen-scenario-root" class="docs-fullscreen-root">
    {#if route.scenarioId && SCENARIO_MAP[route.scenarioId]}
      {@const FullscreenComp = SCENARIO_MAP[route.scenarioId].component}
      <FullscreenComp />
    {:else}
      <p data-testid="scenario-not-found">
        Skenario tidak ditemukan: <code class="docs-inline-code">{route.scenarioId}</code>
      </p>
    {/if}
  </div>
{:else}
  <div class="docs-shell">
    <DocsHeader subpath={route.subpath} onNavigate={handleNavigate} />

    <div class="docs-layout-grid">
      <DocsSidebar
        items={DOCS_INDEX}
        activeSlug={route.slug}
        onNavigate={handleNavigate}
      />

      <main data-testid="docs-main" class="docs-main">
        {#if route.mode === 'home'}
          <DocsHome items={DOCS_INDEX} onNavigate={handleNavigate} />
        {:else if route.mode === 'component' && route.slug && DOCS_PAGES[route.slug]}
          <DocBlocks page={DOCS_PAGES[route.slug]} onNavigate={handleNavigate} />
        {:else}
          <div data-testid="page-not-found" class="docs-not-found">
            <h1>Halaman Tidak Ditemukan</h1>
            <p>
              Komponen <code class="docs-inline-code">{route.slug}</code> belum dimigrasi ke dokumentasi baru.
            </p>
          </div>
        {/if}
      </main>
    </div>
  </div>
{/if}

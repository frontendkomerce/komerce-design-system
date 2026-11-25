<script lang="ts">
  import { onMount } from 'svelte';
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
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (href.startsWith('/svelte')) {
      event.preventDefault();
      window.history.pushState({}, '', href);
      pathname = window.location.pathname;
      window.scrollTo(0, 0);
    }
  }
</script>

{#if route.mode === 'fullscreen'}
  <div data-testid="fullscreen-scenario-root" class="kd:p-8">
    {#if route.scenarioId && SCENARIO_MAP[route.scenarioId]}
      {@const FullscreenComp = SCENARIO_MAP[route.scenarioId].component}
      <FullscreenComp />
    {:else}
      <p data-testid="scenario-not-found" class="kd:text-sm kd:text-foreground-muted">
        Skenario tidak ditemukan: <code>{route.scenarioId}</code>
      </p>
    {/if}
  </div>
{:else}
  <div class="kd:min-h-screen kd:bg-background-default kd:text-foreground-default">
    <DocsHeader subpath={route.subpath} onNavigate={handleNavigate} />

    <div class="docs-layout-grid kd:mx-auto kd:max-w-6xl">
      <DocsSidebar
        items={DOCS_INDEX}
        activeSlug={route.slug}
        onNavigate={handleNavigate}
      />

      <main data-testid="docs-main" class="kd:px-6 kd:py-8">
        {#if route.mode === 'home'}
          <DocsHome items={DOCS_INDEX} onNavigate={handleNavigate} />
        {:else if route.mode === 'component' && route.slug && DOCS_PAGES[route.slug]}
          <DocBlocks page={DOCS_PAGES[route.slug]} onNavigate={handleNavigate} />
        {:else}
          <div data-testid="page-not-found" class="kd:py-12">
            <h1 class="kd:text-xl kd:font-bold">Halaman Tidak Ditemukan</h1>
            <p class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
              Komponen <code>{route.slug}</code> belum dimigrasi ke dokumentasi baru.
            </p>
          </div>
        {/if}
      </main>
    </div>
  </div>
{/if}

<script lang="ts">
  import { onMount } from 'svelte';
  import {
    FRAMEWORKS,
    applyDocsTheme,
    getFrameworkHref,
    getInitialTheme,
    getTopNavLinks,
    withDocsBase,
  } from '@km-design-system/docs-content/shell';

  let { subpath = '' }: { subpath?: string; onNavigate?: (href: string, e: MouseEvent) => void } = $props();
  const fw = 'svelte';
  let theme = $state<'light' | 'dark'>(getInitialTheme());

  onMount(() => {
    applyDocsTheme(theme);
  });

  function handleFrameworkChange(targetFw: string) {
    if (!targetFw || targetFw === fw) return;
    window.location.assign(getFrameworkHref(targetFw, subpath));
  }

  function toggleTheme() {
    theme = applyDocsTheme(theme === 'dark' ? 'light' : 'dark');
  }
</script>

<header data-testid="docs-header" class="docs-header">
  <div class="docs-header-inner">
    <div class="docs-brand-group">
      <a href={withDocsBase('/')} data-testid="docs-title" class="docs-brand-link">
        Komerce Design System
      </a>
      <select
        id="fw-select"
        data-testid="fw-select"
        aria-label="Pilih Framework"
        value={fw}
        onchange={(e) => handleFrameworkChange((e.currentTarget as HTMLSelectElement).value)}
        class="docs-fw-native-select"
      >
        {#each FRAMEWORKS as item (item.id)}
          <option value={item.id}>{item.label}</option>
        {/each}
      </select>
    </div>
    <nav aria-label="Dokumentasi Detail" class="docs-header-right">
      {#each getTopNavLinks() as link (link.slug)}
        <a href={link.href} class="docs-picker-pill-link">{link.label}</a>
      {/each}
      <button
        type="button"
        data-testid="theme-toggle"
        aria-label="Ganti tema gelap atau terang"
        onclick={toggleTheme}
        class="docs-theme-toggle"
      >
        <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
        <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
      </button>
    </nav>
  </div>
</header>

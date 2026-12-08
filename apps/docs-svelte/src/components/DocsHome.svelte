<script lang="ts">
  import { Badge } from '@km-design-system/svelte';
  import { withDocsBase } from '@km-design-system/docs-content/shell';
  import type { DocsIndexEntry } from 'virtual:docs-content';

  let {
    items = [],
    onNavigate,
  }: {
    items: DocsIndexEntry[];
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();

  let firstHref = $derived(withDocsBase(items[0] ? `/svelte/components/${items[0].slug}` : '/svelte/components/button'));
</script>

<div data-testid="docs-home" class="docs-page">
  <section class="docs-hero">
    <div class="docs-meta-row">
      <Badge variant="primary">Svelte 5</Badge>
      <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
    </div>
    <h1 class="docs-home-title">
      Komerce Design System untuk Svelte 5
    </h1>
    <p class="docs-home-lead">
      Dokumentasi interaktif yang dijalankan langsung di runtime Svelte 5 tanpa
      <code class="docs-inline-code">iframe</code>. Setiap contoh kode dibaca langsung dari
      skenario asli dan diuji dengan paket hasil build
      <code class="docs-inline-code">@km-design-system/svelte</code>.
    </p>
    <div class="docs-hero-actions">
      <a
        href={firstHref}
        onclick={(e) => onNavigate?.(firstHref, e)}
        class="docs-home-cta"
      >
        Mulai dari {items[0]?.title || 'Button'} →
      </a>
      <code class="docs-install-pill">pnpm add @km-design-system/svelte</code>
      <a href={withDocsBase('/guides/getting-started')} class="docs-fullscreen-link">
        Panduan Instalasi →
      </a>
    </div>
  </section>

  <section class="docs-pillars-grid" aria-label="Keunggulan Komerce Design System">
    <div class="docs-pillar-card">
      <div class="docs-pillar-title">Satu Sumber, 5 Framework</div>
      <div class="docs-pillar-desc">
        Paket idiomatik untuk React, Vue 3, Vue 2.7, Svelte 5, dan Angular 14 dengan perilaku serta API yang konsisten.
      </div>
    </div>
    <div class="docs-pillar-card">
      <div class="docs-pillar-title">CSS Terisolasi & Zero-Setup</div>
      <div class="docs-pillar-desc">
        Cukup satu impor <code class="docs-inline-code">styles.css</code> berprefiks <code class="docs-inline-code">kd:</code> — aman di aplikasi Bootstrap maupun Tailwind lama.
      </div>
    </div>
    <div class="docs-pillar-card">
      <div class="docs-pillar-title">Aksesibilitas & Headless Core</div>
      <div class="docs-pillar-desc">
        Patuh WAI-ARIA APG untuk fokus & keyboard, dilengkapi controller headless untuk Form, Table, Chart, dan Date.
      </div>
    </div>
  </section>

  <section aria-label="Daftar Komponen" class="docs-section">
    <h2 class="docs-section-title">Daftar Komponen Terverifikasi</h2>
    <div class="docs-home-grid">
      {#each items as item (item.slug)}
        <div class="docs-home-card">
          <div>
            <div class="docs-home-card-title">{item.title}</div>
            <div class="docs-home-card-family">{item.family}</div>
          </div>
          <a
            href={withDocsBase('/svelte/components/' + item.slug)}
            data-testid={'home-component-link-' + item.slug}
            onclick={(e) => onNavigate?.(withDocsBase('/svelte/components/' + item.slug), e)}
            class="docs-home-cta"
          >
            Lihat Dokumentasi →
          </a>
        </div>
      {/each}
    </div>
  </section>
</div>

<script lang="ts">
  import { Badge, Card, CardHeader, Divider } from '@komerce-design/svelte';
  import type { DocsIndexEntry } from 'virtual:docs-content';

  let {
    items = [],
    onNavigate,
  }: {
    items: DocsIndexEntry[];
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();
</script>

<div data-testid="docs-home" class="kd:space-y-6">
  <div>
    <div class="kd:mb-2 kd:flex kd:items-center kd:gap-2">
      <Badge variant="primary">Svelte 5</Badge>
      <Badge variant="outline">Kontrak CSS V0 (prefix kd:)</Badge>
    </div>
    <h1 class="kd:m-0 kd:text-2xl kd:font-bold kd:text-foreground-default">
      Dokumentasi Komponen Komerce Design System (Svelte 5)
    </h1>
    <p class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
      Aplikasi dokumentasi native untuk paket <code>@komerce-design/svelte</code>. Seluruh skenario
      dirender langsung di runtime Svelte 5 tanpa <code>iframe</code>, memakai kode sumber asli dari
      <code>src/scenarios/</code> dan paket hasil build <code>library/svelte</code>.
    </p>
  </div>

  <Divider orientation="horizontal" />

  <section aria-label="Daftar Komponen">
    <h2 class="kd:mb-4 kd:text-lg kd:font-semibold kd:text-foreground-default">
      Daftar Komponen Terverifikasi
    </h2>
    <div class="kd:grid kd:grid-cols-1 kd:gap-4">
      {#each items as item (item.slug)}
        <Card className="kd:p-4">
          <div class="kd:flex kd:items-center kd:justify-between kd:gap-4">
            <div>
              <CardHeader title={item.title} subtitle={item.family} />
            </div>
            <a
              href={'/svelte/components/' + item.slug}
              data-testid={'home-component-link-' + item.slug}
              onclick={(e) => onNavigate?.('/svelte/components/' + item.slug, e)}
              class="kd:rounded-kd-md kd:bg-primary-default kd:px-4 kd:py-2 kd:text-xs kd:font-semibold kd:text-kd-primary-foreground kd:no-underline"
            >
              Lihat Dokumentasi
            </a>
          </div>
        </Card>
      {/each}
    </div>
  </section>
</div>

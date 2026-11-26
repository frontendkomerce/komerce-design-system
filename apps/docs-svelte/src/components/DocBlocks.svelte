<script lang="ts">
  import { onMount } from 'svelte';
  import { Badge } from '@komerce-design/svelte';
  import {
    bindTocScrollSpy,
    buildComponentToc,
    toAnchorId,
  } from '@komerce-design/docs-content/shell';
  import type { DocsPageData } from 'virtual:docs-content';
  import { SCENARIO_MAP } from '../lib/router';
  import ScenarioBlock from './ScenarioBlock.svelte';

  let {
    page,
    onNavigate,
  }: {
    page: DocsPageData;
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();

  let tocItems = $derived(buildComponentToc(page, SCENARIO_MAP));
  let activeTocId = $state('');

  onMount(() => {
    activeTocId = tocItems[0]?.id || '';
    return bindTocScrollSpy(tocItems, (id) => {
      activeTocId = id;
    });
  });
</script>

<div class="docs-guide-shell">
  <article data-testid={'component-page-' + page.slug} class="docs-page">
    <div class="docs-meta-row">
      <Badge variant="secondary">{page.family}</Badge>
      {#if page.apg}
        <a
          href={page.apg}
          target="_blank"
          rel="noreferrer"
          data-testid="apg-link"
          class="docs-apg-link"
        >
          Spesifikasi WAI-ARIA APG
        </a>
      {/if}
    </div>

    {#each page.blocks as block, idx (idx)}
      {#if block.type === 'prose' && block.html}
        <div data-testid="prose-block" class="docs-prose">
          {@html block.html}
        </div>
      {:else if block.type === 'scenario' && block.id && SCENARIO_MAP[block.id]}
        <ScenarioBlock
          scenario={SCENARIO_MAP[block.id]}
          customTitle={block.title}
          descriptionHtml={block.descriptionHtml || ''}
          codeHtml={block.codeHtml || ''}
          {onNavigate}
        />
      {:else if block.type === 'api'}
        <section
          id={toAnchorId('api', block.component || page.slug)}
          data-testid={'api-block-' + (block.component || page.slug)}
          class="docs-section"
        >
          {#if page.slug === 'table'}
            <h4 class="docs-section-title">
              <code class="docs-inline-code">{block.component}</code>
            </h4>
          {:else}
            <h2 class="docs-section-title">
              Referensi API — <code class="docs-inline-code">{block.component}</code>
            </h2>
          {/if}
          <div class="docs-table-wrap">
            <div class="docs-table-scroll">
              <table data-testid="api-table" class="docs-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Tipe</th>
                    <th>Default</th>
                    <th>Deskripsi</th>
                  </tr>
                </thead>
                <tbody data-testid={'api-table-' + (block.component || page.slug)}>
                  {#each block.rows || [] as row (row.name)}
                    <tr data-testid={'api-row-' + row.name}>
                      <td><code>{row.name}</code></td>
                      <td><code>{row.type}</code></td>
                      <td><code>{row.default}</code></td>
                      <td>{row.description}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      {:else if block.type === 'keyboard'}
        <section
          id={toAnchorId('keyboard', block.component || page.slug)}
          data-testid={'keyboard-block-' + (block.component || page.slug)}
          class="docs-section"
        >
          {#if page.slug !== 'table'}
            <h2 class="docs-section-title">Interaksi Keyboard</h2>
          {/if}
          <div class="docs-table-wrap">
            <div class="docs-table-scroll">
              <table data-testid="keyboard-table" class="docs-table">
                <thead>
                  <tr>
                    <th>Tombol</th>
                    <th>Perilaku</th>
                    {#if page.slug !== 'table'}
                      <th>Pengujian</th>
                    {/if}
                  </tr>
                </thead>
                <tbody>
                  {#each block.rows || [] as row, rIdx (rIdx)}
                    <tr data-testid={'keyboard-row-' + rIdx}>
                      <td><code>{row.keys}</code></td>
                      <td>{row.description}</td>
                      {#if page.slug !== 'table'}
                        <td><code>{row.test}</code></td>
                      {/if}
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      {:else if block.type === 'status'}
        <section
          id={toAnchorId('status', block.component || page.slug)}
          data-testid={'status-block-' + (block.component || page.slug)}
          class="docs-section"
        >
          <h2 class="docs-section-title">Status Verifikasi E2E (Svelte 5)</h2>
          <div class="docs-status-card">
            <div data-testid="status-block">
              {#if block.status && Object.keys(block.status).length > 0}
                <div class="docs-table-wrap">
                  <div class="docs-table-scroll">
                    <table data-testid="status-table" class="docs-table">
                      <thead>
                        <tr>
                          <th>Kasus Uji</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {#each Object.entries(block.status) as [testTitle, result] (testTitle)}
                          <tr>
                            <td>{testTitle}</td>
                            <td>
                              <Badge variant={result === 'passed' ? 'success' : 'destructive'}>
                                {result}
                              </Badge>
                            </td>
                          </tr>
                        {/each}
                      </tbody>
                    </table>
                  </div>
                </div>
              {:else}
                <div class="docs-status-empty">
                  <Badge variant="outline">
                    <span data-testid="status-untested">belum diuji</span>
                  </Badge>
                  <span>
                    Laporan E2E Playwright untuk komponen ini belum tersedia di{' '}
                    <code class="docs-inline-code">dist/status/svelte.json</code>.
                  </span>
                </div>
              {/if}
            </div>
          </div>
        </section>
      {/if}
    {/each}
  </article>

  {#if tocItems.length > 0}
    <aside class="docs-guide-toc" aria-label="Di Halaman Ini">
      <div class="docs-guide-toc-title">Di Halaman Ini</div>
      <nav class="docs-guide-toc-list">
        {#each tocItems as item (item.id)}
          <a
            href={'#' + item.id}
            onclick={() => (activeTocId = item.id)}
            class={activeTocId === item.id ? 'docs-guide-toc-link is-active' : 'docs-guide-toc-link'}
          >
            {item.text}
          </a>
        {/each}
      </nav>
    </aside>
  {/if}
</div>

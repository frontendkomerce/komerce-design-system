<script lang="ts">
  import { Badge, Card } from '@komerce-design/svelte';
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
</script>

<article data-testid={'component-page-' + page.slug} class="kd:space-y-6">
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
    <Badge variant="secondary">{page.family}</Badge>
    {#if page.apg}
      <a
        href={page.apg}
        target="_blank"
        rel="noreferrer"
        data-testid="apg-link"
        class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
      >
        Spesifikasi WAI-ARIA APG
      </a>
    {/if}
  </div>

  {#each page.blocks as block, idx (idx)}
    {#if block.type === 'prose' && block.html}
      <div data-testid="prose-block" class="docs-prose kd:my-4">
        {@html block.html}
      </div>
    {:else if block.type === 'scenario' && block.id && SCENARIO_MAP[block.id]}
      <ScenarioBlock
        scenario={SCENARIO_MAP[block.id]}
        customTitle={block.title}
        {onNavigate}
      />
    {:else if block.type === 'api'}
      <section
        data-testid={'api-block-' + (block.component || page.slug)}
        class="kd:my-6"
      >
        <h2 class="kd:mb-3 kd:text-lg kd:font-semibold kd:text-foreground-default">
          Referensi API — <code>{block.component}</code>
        </h2>
        <Card className="kd:p-0">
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
        </Card>
      </section>
    {:else if block.type === 'keyboard'}
      <section
        data-testid={'keyboard-block-' + (block.component || page.slug)}
        class="kd:my-6"
      >
        <h2 class="kd:mb-3 kd:text-lg kd:font-semibold kd:text-foreground-default">
          Interaksi Keyboard
        </h2>
        <Card className="kd:p-0">
          <table data-testid="keyboard-table" class="docs-table">
            <thead>
              <tr>
                <th>Tombol</th>
                <th>Perilaku</th>
                <th>Pengujian</th>
              </tr>
            </thead>
            <tbody>
              {#each block.rows || [] as row, rIdx (rIdx)}
                <tr data-testid={'keyboard-row-' + rIdx}>
                  <td><code>{row.keys}</code></td>
                  <td>{row.description}</td>
                  <td><code>{row.test}</code></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </Card>
      </section>
    {:else if block.type === 'status'}
      <section
        data-testid={'status-block-' + (block.component || page.slug)}
        class="kd:my-6"
      >
        <h2 class="kd:mb-3 kd:text-lg kd:font-semibold kd:text-foreground-default">
          Status Verifikasi E2E (Svelte 5)
        </h2>
        <Card className="kd:p-4">
          <div data-testid="status-block">
            {#if block.status && Object.keys(block.status).length > 0}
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
            {:else}
              <div class="kd:flex kd:items-center kd:gap-2">
                <Badge variant="outline">
                  <span data-testid="status-untested">belum diuji</span>
                </Badge>
                <span class="kd:text-xs kd:text-foreground-muted">
                  Laporan E2E Playwright untuk komponen ini belum tersedia di <code>dist/status/svelte.json</code>.
                </span>
              </div>
            {/if}
          </div>
        </Card>
      </section>
    {/if}
  {/each}
</article>

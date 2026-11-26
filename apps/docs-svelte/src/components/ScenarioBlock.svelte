<script lang="ts">
  import { Badge } from '@komerce-design/svelte';
  import { toAnchorId } from '@komerce-design/docs-content/shell';
  import type { ScenarioEntry } from '../lib/router';

  let {
    scenario,
    customTitle,
    descriptionHtml = '',
    codeHtml = '',
    onNavigate,
  }: {
    scenario: ScenarioEntry;
    customTitle?: string;
    descriptionHtml?: string;
    codeHtml?: string;
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();

  let ScenarioComp = $derived(scenario.component);
  let isTableScenario = $derived(scenario.id.startsWith('table/'));
  let codeExpanded = $state(!scenario.id.startsWith('table/'));
  let copied = $state(false);

  function handleCopy() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(scenario.code);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 1400);
    }
  }
</script>

<section
  id={toAnchorId('scenario', scenario.id)}
  data-testid={'scenario-card-' + scenario.id}
  class="docs-scenario-card"
>
  <div class="docs-scenario-header">
    <div class="docs-scenario-title-group">
      <h3 class="docs-scenario-title">{customTitle || scenario.title}</h3>
      {#if !isTableScenario}
        <Badge variant="secondary">
          <span
            data-testid={'scenario-meta-' + scenario.id}
            data-lines={scenario.lineCount}
            data-props={scenario.propCount}
          >
            {scenario.lineCount} baris · {scenario.propCount} props
          </span>
        </Badge>
      {/if}
    </div>

    <a
      href={'/svelte/scenarios/' + scenario.id}
      data-testid={'fullscreen-link-' + scenario.id}
      onclick={(e) => onNavigate?.('/svelte/scenarios/' + scenario.id, e)}
      class="docs-fullscreen-link"
    >
      Buka layar penuh
    </a>
  </div>

  {#if descriptionHtml}
    <div class="docs-prose docs-scenario-desc">
      {@html descriptionHtml}
    </div>
  {/if}

  <div data-testid={'demo-box-' + scenario.id} class="docs-demo-box">
    <ScenarioComp />
  </div>

  <div class="docs-code-wrap">
    <div class="docs-code-toolbar">
      <div class="docs-code-source">
        Sumber: <code class="docs-inline-code">{scenario.relPath}</code>
      </div>
      <div class="docs-code-actions">
        <button type="button" onclick={handleCopy} class="docs-code-toggle-btn">
          {copied ? 'Tersalin!' : 'Salin'}
        </button>
        <button
          type="button"
          aria-expanded={codeExpanded}
          data-testid={'code-toggle-' + scenario.id}
          onclick={() => (codeExpanded = !codeExpanded)}
          class="docs-code-toggle-btn"
        >
          {codeExpanded ? 'Sembunyikan Kode' : 'Tampilkan Kode'}
        </button>
      </div>
    </div>
    {#if codeExpanded}
      {#if codeHtml}
        <div data-testid={'code-block-' + scenario.id} class="docs-code-card">
          {@html codeHtml}
        </div>
      {:else}
        <pre data-testid={'code-block-' + scenario.id} class="docs-code-block"><code>{scenario.code}</code></pre>
      {/if}
    {/if}
  </div>
</section>

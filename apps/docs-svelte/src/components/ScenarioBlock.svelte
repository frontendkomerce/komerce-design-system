<script lang="ts">
  import { Badge } from '@komerce-design/svelte';
  import type { ScenarioEntry } from '../lib/router';
  import { slugifyId } from '../lib/router';

  let {
    scenario,
    customTitle,
    onNavigate,
  }: {
    scenario: ScenarioEntry;
    customTitle?: string;
    onNavigate?: (href: string, e: MouseEvent) => void;
  } = $props();

  let slugId = $derived(slugifyId(scenario.id));
  let ScenarioComp = $derived(scenario.component);
</script>

<section
  data-testid={'scenario-card-' + scenario.id}
  class="kd:my-6 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-5"
>
  <div data-testid={'scenario-card-' + slugId}>
    <div class="kd:mb-4 kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
      <div class="kd:flex kd:items-center kd:gap-2">
        <h3 class="kd:m-0 kd:text-base kd:font-semibold kd:text-foreground-default">
          {customTitle || scenario.title}
        </h3>
        <Badge variant="secondary">
          <span data-testid={'scenario-meta-' + scenario.id}>
            <span data-testid={'scenario-meta-' + slugId}>
              {scenario.lineCount} baris · {scenario.propCount} props
            </span>
          </span>
        </Badge>
      </div>

      <a
        href={'/svelte/scenarios/' + scenario.id}
        data-testid={'fullscreen-link-' + scenario.id}
        onclick={(e) => onNavigate?.('/svelte/scenarios/' + scenario.id, e)}
        class="kd:text-xs kd:font-medium kd:text-primary-default kd:underline"
      >
        <span data-testid={'fullscreen-link-' + slugId}>Buka layar penuh</span>
      </a>
    </div>

    <div
      data-testid={'demo-box-' + scenario.id}
      class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-6"
    >
      <div data-testid={'demo-box-' + slugId}>
        <ScenarioComp />
      </div>
    </div>

    <div class="kd:mt-4">
      <div class="kd:mb-1 kd:text-xs kd:font-medium kd:text-foreground-muted">
        Sumber: <code>{scenario.relPath}</code>
      </div>
      <pre
        data-testid={'code-block-' + scenario.id}
        class="kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-muted kd:p-4 kd:text-xs kd:text-foreground-default"
      ><code data-testid={'code-block-' + slugId}>{scenario.code}</code></pre>
    </div>
  </div>
</section>

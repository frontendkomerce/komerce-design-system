<script lang="ts">
  import { ChartLine, Tooltip, createTooltipController } from '@km-design-system/svelte';

  const DATA = [
    { label: 'Jan', values: [2400000, 1800000] },
    { label: 'Feb', values: [3100000, 2200000] },
    { label: 'Mar', values: [2800000, 2600000] },
    { label: 'Apr', values: [3900000, 3000000] },
  ];

  const tip = createTooltipController<{ label: string; items: Array<{ key: string; name: string; displayValue: string; colorStyle?: string }> }>({ position: 'top' });
  const tipStore = tip.store;
</script>

<div class="kd:w-full kd:py-4">
  <ChartLine
    data={DATA}
    seriesNames={['Invoice Lunas', 'Pending']}
    seriesColors={['#08A0F7', '#F59E0B']}
    area={true}
    smooth={true}
    chartClassName="kd:h-48"
    {...tip.bindChart()}
  />
  <Tooltip
    {...tip.bindTooltip()}
    showDot={false}
    contentClassName="kd:bg-background-default kd:text-foreground-default kd:border kd:border-border-default kd:p-2.5 kd:text-left kd:max-w-none"
  >
    <div slot="content" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
      {#if $tipStore.data}
        <span class="kd:font-semibold">{$tipStore.data.label}</span>
        {#each $tipStore.data.items as item (item.key)}
          <div class="kd:flex kd:items-center kd:justify-between kd:gap-4">
            <span class="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted">
              <span class="kd:h-2 kd:w-2 kd:rounded-full" style="background-color: {item.colorStyle}" />
              {item.name}
            </span>
            <span class="kd:font-medium">{item.displayValue}</span>
          </div>
        {/each}
      {/if}
    </div>
  </Tooltip>
</div>

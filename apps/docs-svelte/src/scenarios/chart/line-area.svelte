<script lang="ts">
  import { Chart, ChartLine, ChartLegend, ChartLegendItem, Tooltip, createTooltipController, toggleListItem } from '@km-design-system/svelte';

  const series = [
    { name: 'Pendapatan', color: '#08A0F7' },
    { name: 'Target', color: '#10B981' },
  ];

  const data = [
    { label: 'Jan', values: [120, 100] },
    { label: 'Feb', values: [145, 115] },
    { label: 'Mar', values: [132, 130] },
    { label: 'Apr', values: [178, 145] },
    { label: 'Mei', values: [195, 160] },
  ];

  let mutedSeries: number[] = [];
  const tip = createTooltipController({ position: 'top' });

  function toggleSeries(idx: number) {
    mutedSeries = toggleListItem(mutedSeries, idx);
  }
</script>

<Chart title="Tren Pendapatan Bulanan" description="Klik item legenda untuk menyembunyikan atau menampilkan seri">
  <ChartLegend>
    {#each series as s, idx (s.name)}
      <ChartLegendItem
        color={s.color}
        interactive={true}
        active={!mutedSeries.includes(idx)}
        onClick={() => toggleSeries(idx)}
      >
        {s.name}
      </ChartLegendItem>
    {/each}
  </ChartLegend>
  <ChartLine
    area={true}
    areaGradient={true}
    smooth={true}
    showDataLabels={true}
    seriesNames={series.map((s) => s.name)}
    seriesColors={series.map((s) => s.color)}
    {mutedSeries}
    {data}
    {...tip.bindChart()}
  />
  <Tooltip {...tip.bindTooltip()} />
</Chart>

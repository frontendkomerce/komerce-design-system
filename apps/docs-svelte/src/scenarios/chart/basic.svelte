<script lang="ts">
  import { Chart, ChartBar, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/svelte';

  const data = [
    { label: 'Sen', value: 120 },
    { label: 'Sel', value: 90 },
    { label: 'Rab', value: 165 },
    { label: 'Kam', value: 110 },
    { label: 'Jum', value: 150 },
  ];

  const tip = createTooltipController({ position: 'top' });
</script>

<Chart title="Ringkasan Pengiriman" description="Jumlah paket harian minggu ini">
  <ChartBar yTicks={[200, 150, 100, 50, 0]} maxValue={200} {data} {...tip.bindChart()} />
  <Tooltip {...tip.bindTooltip()} />
  <ChartLegend>
    <ChartLegendItem colorClass="kd:bg-chart-series-1">Paket Terkirim</ChartLegendItem>
  </ChartLegend>
</Chart>

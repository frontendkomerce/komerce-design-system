<script lang="ts">
  import { Chart, ChartBar, ChartHorizontalBar, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/svelte';

  const stackedData = [
    { label: 'Sen', values: [60, 45, 30] },
    { label: 'Sel', values: [45, 35, 25] },
    { label: 'Rab', values: [80, 50, 40] },
    { label: 'Kam', values: [55, 40, 30] },
  ];

  const horizontalData = [
    { label: 'Komship', value: 85 },
    { label: 'Kompack', value: 65 },
    { label: 'Komtim', value: 50 },
    { label: 'Komcards', value: 35 },
  ];

  const tip = createTooltipController({ position: 'top' });
</script>

<div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
  <Chart title="Komposisi Kanal (Stacked Bar)" description="Distribusi pesanan per kanal">
    <ChartBar
      yTicks={[200, 150, 100, 50, 0]}
      maxValue={200}
      stacked={true}
      seriesNames={['Reguler', 'Express', 'Kargo']}
      data={stackedData}
      {...tip.bindChart()}
    />
    <ChartLegend>
      <ChartLegendItem colorClass="kd:bg-chart-series-1">Reguler</ChartLegendItem>
      <ChartLegendItem colorClass="kd:bg-chart-series-2">Express</ChartLegendItem>
      <ChartLegendItem colorClass="kd:bg-chart-series-3">Kargo</ChartLegendItem>
    </ChartLegend>
  </Chart>
  <Chart title="Peringkat Layanan (Horizontal Bar)" description="Porsi pemakaian fitur (%)">
    <ChartHorizontalBar maxValue={100} valueSuffix="%" data={horizontalData} {...tip.bindChart()} />
  </Chart>
  <Tooltip {...tip.bindTooltip()} />
</div>

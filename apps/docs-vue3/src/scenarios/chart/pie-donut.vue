<script setup>
import { Chart, ChartPie, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/vue3';

const pieData = [
  { label: 'Express', value: 45 },
  { label: 'Reguler', value: 30 },
  { label: 'Kargo', value: 15 },
  { label: 'Instan', value: 10 },
];

const tip = createTooltipController({ position: 'top' });
</script>

<template>
  <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
    <Chart title="Donut Chart" description="Proporsi layanan dengan label total di tengah">
      <ChartPie :inner-radius="30" center-label="45.2K" :data="pieData" v-bind="tip.bindChart()" />
      <ChartLegend>
        <ChartLegendItem color-class="kd:bg-chart-series-1">Express</ChartLegendItem>
        <ChartLegendItem color-class="kd:bg-chart-series-2">Reguler</ChartLegendItem>
        <ChartLegendItem color-class="kd:bg-chart-series-3">Kargo</ChartLegendItem>
        <ChartLegendItem color-class="kd:bg-chart-series-4">Instan</ChartLegendItem>
      </ChartLegend>
    </Chart>
    <Chart title="Pie Chart" description="Lingkaran penuh (innerRadius = 0)">
      <ChartPie :inner-radius="0" :data="pieData" v-bind="tip.bindChart()" />
    </Chart>
    <Tooltip v-bind="tip.bindTooltip()" />
  </div>
</template>

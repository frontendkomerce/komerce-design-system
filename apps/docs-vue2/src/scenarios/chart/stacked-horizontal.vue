<script>
import { Chart, ChartBar, ChartHorizontalBar, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/vue2';

export default {
  name: 'Vue2ChartStackedHorizontalScenario',
  components: { Chart, ChartBar, ChartHorizontalBar, ChartLegend, ChartLegendItem, Tooltip },
  data() {
    return {
      tip: createTooltipController({ position: 'top' }),
      stackedData: [
        { label: 'Sen', values: [60, 45, 30] },
        { label: 'Sel', values: [45, 35, 25] },
        { label: 'Rab', values: [80, 50, 40] },
        { label: 'Kam', values: [55, 40, 30] },
      ],
      horizontalData: [
        { label: 'Komship', value: 85 },
        { label: 'Kompack', value: 65 },
        { label: 'Komtim', value: 50 },
        { label: 'Komcards', value: 35 },
      ],
    };
  },
};
</script>

<template>
  <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
    <Chart title="Komposisi Kanal (Stacked Bar)" description="Distribusi pesanan per kanal">
      <ChartBar
        :y-ticks="[200, 150, 100, 50, 0]"
        :max-value="200"
        :stacked="true"
        :series-names="['Reguler', 'Express', 'Kargo']"
        :data="stackedData"
        v-bind="tip.bindChart()"
      />
      <ChartLegend>
        <ChartLegendItem color-class="kd:bg-chart-series-1">Reguler</ChartLegendItem>
        <ChartLegendItem color-class="kd:bg-chart-series-2">Express</ChartLegendItem>
        <ChartLegendItem color-class="kd:bg-chart-series-3">Kargo</ChartLegendItem>
      </ChartLegend>
    </Chart>
    <Chart title="Peringkat Layanan (Horizontal Bar)" description="Porsi pemakaian fitur (%)">
      <ChartHorizontalBar :max-value="100" value-suffix="%" :data="horizontalData" v-bind="tip.bindChart()" />
    </Chart>
    <Tooltip v-bind="tip.bindTooltip()" />
  </div>
</template>

<script>
import { Chart, ChartBar, ChartLegend, ChartLegendItem, Tooltip, createTooltipController } from '@km-design-system/vue2';

export default {
  name: 'Vue2ChartBasicScenario',
  components: { Chart, ChartBar, ChartLegend, ChartLegendItem, Tooltip },
  data() {
    return {
      tip: createTooltipController({ position: 'top' }),
      data: [
        { label: 'Sen', value: 120 },
        { label: 'Sel', value: 90 },
        { label: 'Rab', value: 165 },
        { label: 'Kam', value: 110 },
        { label: 'Jum', value: 150 },
      ],
    };
  },
};
</script>

<template>
  <Chart title="Ringkasan Pengiriman" description="Jumlah paket harian minggu ini">
    <ChartBar :y-ticks="[200, 150, 100, 50, 0]" :max-value="200" :data="data" v-bind="tip.bindChart()" />
    <Tooltip v-bind="tip.bindTooltip()" />
    <ChartLegend>
      <ChartLegendItem color-class="kd:bg-chart-series-1">Paket Terkirim</ChartLegendItem>
    </ChartLegend>
  </Chart>
</template>

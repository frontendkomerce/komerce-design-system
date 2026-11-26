<script>
import { Chart, ChartBar, ChartLegend, ChartLegendItem } from '@komerce-design/vue2';

export default {
  name: 'Vue2ChartBasicScenario',
  components: { Chart, ChartBar, ChartLegend, ChartLegendItem },
  data() {
    return {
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
    <ChartBar :y-ticks="[200, 150, 100, 50, 0]" :max-value="200" :data="data" />
    <ChartLegend>
      <ChartLegendItem color-class="kd:bg-chart-series-1">Paket Terkirim</ChartLegendItem>
    </ChartLegend>
  </Chart>
</template>

<script>
import { Chart, ChartGauge, ChartFunnel, ChartWaterfall, Tooltip, createTooltipController } from '@km-design-system/vue2';

export default {
  name: 'Vue2ChartGaugeFunnelWaterfallScenario',
  components: { Chart, ChartGauge, ChartFunnel, ChartWaterfall, Tooltip },
  data() {
    return {
      tip: createTooltipController({ position: 'top' }),
      funnelData: [
        { label: 'Kunjungan', value: 12500 },
        { label: 'Keranjang', value: 6400 },
        { label: 'Checkout', value: 3200 },
        { label: 'Lunas', value: 2100 },
      ],
      waterfallData: [
        { label: 'Awal', value: 120 },
        { label: '+Jual', value: 55 },
        { label: '-Retur', value: -25 },
        { label: '-Biaya', value: -20 },
        { label: 'Akhir', value: 130, isTotal: true },
      ],
    };
  },
};
</script>

<template>
  <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-3">
    <Chart title="Pencapaian SLA (Gauge)" description="Target pengiriman tepat waktu">
      <ChartGauge :value="84" :min="0" :max="100" v-bind="tip.bindChart()" />
    </Chart>
    <Chart title="Konversi Pesanan (Funnel)" description="Tahapan dari kunjungan hingga lunas">
      <ChartFunnel :data="funnelData" v-bind="tip.bindChart()" />
    </Chart>
    <Chart title="Jembatan Laba Bersih (Waterfall)" description="Perubahan kumulatif pendapatan">
      <ChartWaterfall :zoomable="true" :y-ticks="[200, 150, 100, 50, 0]" :max-value="200" :show-data-labels="true" :data="waterfallData" v-bind="tip.bindChart()" />
    </Chart>
    <Tooltip v-bind="tip.bindTooltip()" />
  </div>
</template>

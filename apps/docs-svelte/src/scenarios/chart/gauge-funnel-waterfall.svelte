<script lang="ts">
  import { Chart, ChartGauge, ChartFunnel, ChartWaterfall, Tooltip, createTooltipController } from '@km-design-system/svelte';

  const funnelData = [
    { label: 'Kunjungan', value: 12500 },
    { label: 'Keranjang', value: 6400 },
    { label: 'Checkout', value: 3200 },
    { label: 'Lunas', value: 2100 },
  ];

  const waterfallData = [
    { label: 'Awal', value: 120 },
    { label: '+Jual', value: 55 },
    { label: '-Retur', value: -25 },
    { label: '-Biaya', value: -20 },
    { label: 'Akhir', value: 130, isTotal: true },
  ];

  const tip = createTooltipController({ position: 'top' });
</script>

<div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-3">
  <Chart title="Pencapaian SLA (Gauge)" description="Target pengiriman tepat waktu">
    <ChartGauge value={84} min={0} max={100} {...tip.bindChart()} />
  </Chart>
  <Chart title="Konversi Pesanan (Funnel)" description="Tahapan dari kunjungan hingga lunas">
    <ChartFunnel data={funnelData} {...tip.bindChart()} />
  </Chart>
  <Chart title="Jembatan Laba Bersih (Waterfall)" description="Perubahan kumulatif pendapatan">
    <ChartWaterfall
      zoomable={true}
      yTicks={[200, 150, 100, 50, 0]}
      maxValue={200}
      showDataLabels={true}
      data={waterfallData}
      {...tip.bindChart()}
    />
  </Chart>
  <Tooltip {...tip.bindTooltip()} />
</div>

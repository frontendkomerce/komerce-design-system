<script setup>
import { ref } from 'vue';
import { Chart, ChartLine, ChartLegend, ChartLegendItem, Tooltip, createTooltipController, toggleListItem } from '@km-design-system/vue3';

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

const mutedSeries = ref([]);
const tip = createTooltipController({ position: 'top' });

function toggleSeries(idx) {
  mutedSeries.value = toggleListItem(mutedSeries.value, idx);
}
</script>

<template>
  <Chart title="Tren Pendapatan Bulanan" description="Klik item legenda untuk menyembunyikan atau menampilkan seri">
    <ChartLegend>
      <ChartLegendItem
        v-for="(s, idx) in series"
        :key="s.name"
        :color="s.color"
        :interactive="true"
        :active="!mutedSeries.includes(idx)"
        :on-click="() => toggleSeries(idx)"
      >
        {{ s.name }}
      </ChartLegendItem>
    </ChartLegend>
    <ChartLine
      :area="true"
      :area-gradient="true"
      :smooth="true"
      :show-data-labels="true"
      :series-names="series.map((s) => s.name)"
      :series-colors="series.map((s) => s.color)"
      :muted-series="mutedSeries"
      :data="data"
      v-bind="tip.bindChart()"
    />
    <Tooltip v-bind="tip.bindTooltip()" />
  </Chart>
</template>

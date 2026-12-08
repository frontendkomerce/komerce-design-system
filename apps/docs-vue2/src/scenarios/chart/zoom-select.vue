<script>
import { Chart, ChartBar, ChartLine, Tooltip, createTooltipController } from '@km-design-system/vue2';

export default {
  name: 'Vue2ChartZoomSelectScenario',
  components: { Chart, ChartBar, ChartLine, Tooltip },
  data() {
    return {
      tip: createTooltipController({ position: 'top' }),
      zoomData: [
        { label: 'D1', value: 85 },
        { label: 'D2', value: 110 },
        { label: 'D3', value: 95 },
        { label: 'D4', value: 150 },
        { label: 'D5', value: 175 },
        { label: 'D6', value: 130 },
        { label: 'D7', value: 190 },
        { label: 'D8', value: 160 },
      ],
    };
  },
};
</script>

<template>
  <div class="kd:grid kd:w-full kd:grid-cols-1 kd:gap-4 kd:md:grid-cols-2">
    <Chart title="Line Chart Drag-to-Zoom" description="Drag kursor secara horizontal pada area grafik untuk zoom">
      <ChartLine :zoomable="true" :area="true" :smooth="true" :data="zoomData" v-bind="tip.bindChart()" />
    </Chart>
    <Chart title="Bar Chart Drag-to-Zoom" description="Drag kursor pada area batang untuk memperbesar rentang hari">
      <ChartBar :zoomable="true" :y-ticks="[200, 150, 100, 50, 0]" :max-value="200" :data="zoomData" v-bind="tip.bindChart()" />
    </Chart>
    <Tooltip v-bind="tip.bindTooltip()" />
  </div>
</template>

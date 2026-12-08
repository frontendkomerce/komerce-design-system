<script>
import { ChartLine, Tooltip, createTooltipController } from '@km-design-system/vue2';

const DATA = [
  { label: 'Jan', values: [2400000, 1800000] },
  { label: 'Feb', values: [3100000, 2200000] },
  { label: 'Mar', values: [2800000, 2600000] },
  { label: 'Apr', values: [3900000, 3000000] },
];

export default {
  name: 'Vue2TooltipChartBoundScenario',
  components: { ChartLine, Tooltip },
  data() {
    const tip = createTooltipController({ position: 'top' });
    return {
      chartData: DATA,
      tip,
      snap: tip.getSnapshot(),
      unsub: null,
    };
  },
  created() {
    this.unsub = this.tip.subscribeChanges((next) => {
      this.snap = next;
    });
  },
  beforeDestroy() {
    if (this.unsub) this.unsub();
  },
};
</script>

<template>
  <div class="kd:w-full kd:py-4">
    <ChartLine
      :data="chartData"
      :series-names="['Invoice Lunas', 'Pending']"
      :series-colors="['#08A0F7', '#F59E0B']"
      :area="true"
      :smooth="true"
      chart-class-name="kd:h-48"
      v-bind="tip.bindChart()"
    />
    <Tooltip
      v-bind="tip.bindTooltip()"
      :show-dot="false"
      content-class-name="kd:bg-background-default kd:text-foreground-default kd:border kd:border-border-default kd:p-2.5 kd:text-left kd:max-w-none"
    >
      <template #content>
        <div v-if="snap.data" class="kd:flex kd:min-w-40 kd:flex-col kd:gap-1 kd:text-xs">
          <span class="kd:font-semibold">{{ snap.data.label }}</span>
          <div v-for="item in snap.data.items" :key="item.key" class="kd:flex kd:items-center kd:justify-between kd:gap-4">
            <span class="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted">
              <span class="kd:h-2 kd:w-2 kd:rounded-full" :style="{ backgroundColor: item.colorStyle }" />
              {{ item.name }}
            </span>
            <span class="kd:font-medium">{{ item.displayValue }}</span>
          </div>
        </div>
      </template>
    </Tooltip>
  </div>
</template>

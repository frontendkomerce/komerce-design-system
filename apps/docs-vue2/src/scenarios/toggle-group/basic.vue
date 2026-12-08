<script>
import { Toggle, ToggleGroup } from '@km-design-system/vue2';

export default {
  name: 'Vue2ToggleGroupBasicScenario',
  components: { Toggle, ToggleGroup },
  data() {
    return {
      options: ['Harian', 'Mingguan', 'Bulanan'],
      period: 'Harian',
    };
  },
  methods: {
    selectPeriod(opt) {
      this.period = opt;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <ToggleGroup aria-label="Rentang laporan">
      <Toggle
        v-for="opt in options"
        :key="opt"
        :pressed="period === opt"
        @pressed-change="() => selectPeriod(opt)"
      >
        {{ opt }}
      </Toggle>
    </ToggleGroup>
    <span data-testid="toggle-group-value" class="kd:text-sm kd:text-foreground-muted">
      Periode: {{ period }}
    </span>
  </div>
</template>

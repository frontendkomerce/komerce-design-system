<script setup>
import { ref } from 'vue';
import { Toggle, ToggleGroup } from '@km-design-system/vue3';

const options = ['Harian', 'Mingguan', 'Bulanan'];
const period = ref('Harian');
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <ToggleGroup aria-label="Rentang laporan">
      <Toggle
        v-for="opt in options"
        :key="opt"
        :pressed="period === opt"
        @pressed-change="() => (period = opt)"
      >
        {{ opt }}
      </Toggle>
    </ToggleGroup>
    <span data-testid="toggle-group-value" class="kd:text-sm kd:text-foreground-muted">
      Periode: {{ period }}
    </span>
  </div>
</template>

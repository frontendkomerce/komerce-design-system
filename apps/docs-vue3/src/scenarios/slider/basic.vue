<script setup>
import { ref } from 'vue';
import { Slider } from '@km-design-system/vue3';

const value = ref(50);
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
    <Slider
      label="Batas Berat Maksimal (kg)"
      :min="0"
      :max="100"
      :step="5"
      :value="value"
      :show-label="true"
      :show-value="true"
      @value-change="(v) => (value = v)"
    />
    <span data-testid="slider-value" class="kd:text-sm kd:text-foreground-muted">
      Nilai: {{ value }} kg
    </span>
  </div>
</template>

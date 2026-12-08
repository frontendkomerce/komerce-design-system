<script setup>
import { ref } from 'vue';
import { Stepper, StepperItem } from '@km-design-system/vue3';

const steps = ['Data Pengirim', 'Alamat Tujuan', 'Konfirmasi'];
const active = ref(1);
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Stepper orientation="horizontal" aria-label="Langkah kirim paket">
      <StepperItem
        v-for="(label, idx) in steps"
        :key="label"
        :index="idx + 1"
        :status="idx < active ? 'completed' : idx === active ? 'active' : 'upcoming'"
        :is-last="idx === steps.length - 1"
        @click="active = idx"
      >
        {{ label }}
      </StepperItem>
    </Stepper>
    <span data-testid="stepper-active" class="kd:text-sm kd:text-foreground-muted">
      Langkah aktif: {{ steps[active] }}
    </span>
  </div>
</template>

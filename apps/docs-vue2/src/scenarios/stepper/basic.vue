<script>
import { Stepper, StepperItem } from '@komerce-design/vue2';

export default {
  name: 'Vue2StepperBasicScenario',
  components: { Stepper, StepperItem },
  data() {
    return {
      steps: ['Data Pengirim', 'Alamat Tujuan', 'Konfirmasi'],
      active: 1,
    };
  },
  methods: {
    setActive(idx) {
      this.active = idx;
    },
  },
};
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
        :on-click="() => setActive(idx)"
      >
        {{ label }}
      </StepperItem>
    </Stepper>
    <span data-testid="stepper-active" class="kd:text-sm kd:text-foreground-muted">
      Langkah aktif: {{ steps[active] }}
    </span>
  </div>
</template>

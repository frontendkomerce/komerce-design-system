<script>
import { TimePicker } from '@km-design-system/vue2';

export default {
  name: 'Vue2TimePickerBasicScenario',
  components: { TimePicker },
  data() {
    return { time: '' };
  },
  methods: {
    onValueChange(v) {
      this.time = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <TimePicker
      label="Jam Penjemputan"
      placeholder="Pilih jam"
      :value="time"
      @value-change="onValueChange"
    />
    <span data-testid="timepicker-value" class="kd:text-sm kd:text-foreground-muted">
      Jam: {{ time || '(belum dipilih)' }}
    </span>
  </div>
</template>

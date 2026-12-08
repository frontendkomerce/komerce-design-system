<script>
import { DatePicker } from '@km-design-system/vue2';

export default {
  name: 'Vue2DatePickerBasicScenario',
  components: { DatePicker },
  data() {
    return { date: '' };
  },
  methods: {
    onValueChange(v) {
      this.date = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <DatePicker
      label="Tanggal Penjemputan"
      placeholder="Pilih tanggal"
      :value="date"
      @value-change="onValueChange"
    />
    <span data-testid="datepicker-value" class="kd:text-sm kd:text-foreground-muted">
      Tanggal: {{ date || '(belum dipilih)' }}
    </span>
  </div>
</template>

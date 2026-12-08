<script>
import { DatePicker } from '@km-design-system/vue2';

export default {
  name: 'Vue2DatePickerMonthYearScenario',
  components: { DatePicker },
  data() {
    return {
      monthVal: '2026-08',
      yearVal: '2026',
    };
  },
  methods: {
    onMonthValueChange(v) {
      this.monthVal = v;
    },
    onYearValueChange(v) {
      this.yearVal = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
      <DatePicker
        mode="month"
        label="Periode Bulan Rekap"
        :year="2026"
        :value="monthVal"
        :show-hint="true"
        @value-change="onMonthValueChange"
      />
      <DatePicker
        mode="year"
        label="Tahun Fiskal"
        :min-year="2020"
        :max-year="2029"
        year-grid-title="Pilih Tahun Fiskal"
        :value="yearVal"
        :show-hint="true"
        @value-change="onYearValueChange"
      />
    </div>
    <div class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted">
      <span data-testid="datepicker-month-value">Bulan: {{ monthVal }}</span>
      <span data-testid="datepicker-year-value">Tahun: {{ yearVal }}</span>
    </div>
  </div>
</template>

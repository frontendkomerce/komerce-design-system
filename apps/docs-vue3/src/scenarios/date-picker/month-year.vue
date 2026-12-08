<script setup>
import { ref } from 'vue';
import { DatePicker } from '@km-design-system/vue3';

const monthVal = ref('2026-08');
const yearVal = ref('2026');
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
        @value-change="(v) => (monthVal = v)"
      />
      <DatePicker
        mode="year"
        label="Tahun Fiskal"
        :min-year="2020"
        :max-year="2029"
        year-grid-title="Pilih Tahun Fiskal"
        :value="yearVal"
        :show-hint="true"
        @value-change="(v) => (yearVal = v)"
      />
    </div>
    <div class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted">
      <span data-testid="datepicker-month-value">Bulan: {{ monthVal }}</span>
      <span data-testid="datepicker-year-value">Tahun: {{ yearVal }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { DatePicker, TimePicker } from '@komerce-design/vue3';

const futureDate = ref('2026-08-18');
const pastDate = ref('2026-08-14');
const workTime = ref('10:00');

function skipWeekend(d) {
  return d.weekday === 0 || d.weekday === 6;
}
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
      <DatePicker
        label="Mulai Hari Ini & Seterusnya"
        today="2026-08-17"
        min-date="today"
        :value="futureDate"
        :show-hint="true"
        hint="minDate='today' (17 Agu 2026 ke atas)"
        @value-change="(v) => (futureDate = v)"
      />
      <DatePicker
        label="Hari Ini & Sebelumnya (Hari Kerja)"
        today="2026-08-17"
        max-date="today"
        :disabled-date="skipWeekend"
        :value="pastDate"
        :show-hint="true"
        hint="maxDate='today' + skip Sabtu/Minggu"
        @value-change="(v) => (pastDate = v)"
      />
      <TimePicker
        label="Jam Operasional Kurir"
        format="HH:mm"
        min-time="09:00"
        max-time="17:00"
        :value="workTime"
        :show-hint="true"
        hint="minTime='09:00' s/d maxTime='17:00'"
        @value-change="(v) => (workTime = v)"
      />
    </div>
    <div
      data-testid="datepicker-minmax-value"
      class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
    >
      <span>Jadwal Maju: {{ futureDate }}</span>
      <span>Riwayat Mundur: {{ pastDate }}</span>
      <span>Jam Kerja: {{ workTime }}</span>
    </div>
  </div>
</template>

<script>
import { DatePicker, TimePicker } from '@komerce-design/vue2';

export default {
  name: 'Vue2DatePickerMinMaxDisabledScenario',
  components: { DatePicker, TimePicker },
  data() {
    return {
      futureDate: '2026-08-18',
      pastDate: '2026-08-14',
      workTime: '10:00',
    };
  },
  methods: {
    skipWeekend(d) {
      return d.weekday === 0 || d.weekday === 6;
    },
    onFutureChange(v) {
      this.futureDate = v;
    },
    onPastChange(v) {
      this.pastDate = v;
    },
    onTimeChange(v) {
      this.workTime = v;
    },
  },
};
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
        @value-change="onFutureChange"
      />
      <DatePicker
        label="Hari Ini & Sebelumnya (Hari Kerja)"
        today="2026-08-17"
        max-date="today"
        :disabled-date="skipWeekend"
        :value="pastDate"
        :show-hint="true"
        hint="maxDate='today' + skip Sabtu/Minggu"
        @value-change="onPastChange"
      />
      <TimePicker
        label="Jam Operasional Kurir"
        format="HH:mm"
        min-time="09:00"
        max-time="17:00"
        :value="workTime"
        :show-hint="true"
        hint="minTime='09:00' s/d maxTime='17:00'"
        @value-change="onTimeChange"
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

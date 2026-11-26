<script>
import { DatePicker, TimePicker } from '@komerce-design/vue2';

export default {
  name: 'Vue2DatePickerMinMaxDisabledScenario',
  components: { DatePicker, TimePicker },
  data() {
    return {
      futureDate: '2026-08-18',
      pastDate: '2026-08-14',
      futureRange: '2026-08-18 – 2026-09-05',
      pastRange: '2026-07-28 – 2026-08-14',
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
    onFutureRangeChange(v) {
      this.futureRange = v;
    },
    onPastRangeChange(v) {
      this.pastRange = v;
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
      <DatePicker
        mode="range"
        label="Rentang Hari Ini & Seterusnya"
        today="2026-08-17"
        min-date="today"
        max-date="2026-09-25"
        :value="futureRange"
        :show-hint="true"
        hint="mode='range' + minDate='today' s/d 25 Sep 2026"
        @value-change="onFutureRangeChange"
      />
      <DatePicker
        mode="range"
        label="Rentang Hari Ini & Sebelumnya"
        today="2026-08-17"
        min-date="2026-07-10"
        max-date="today"
        :value="pastRange"
        :show-hint="true"
        hint="mode='range' + 10 Jul 2026 s/d maxDate='today'"
        @value-change="onPastRangeChange"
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
      <span>Rentang Maju: {{ futureRange }}</span>
      <span>Rentang Mundur: {{ pastRange }}</span>
      <span>Jam Kerja: {{ workTime }}</span>
    </div>
  </div>
</template>

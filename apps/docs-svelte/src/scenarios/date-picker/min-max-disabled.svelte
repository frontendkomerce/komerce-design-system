<script lang="ts">
  import { DatePicker, TimePicker, type DisabledDateContext } from '@komerce-design/svelte';

  let futureDate = $state('2026-08-18');
  let pastDate = $state('2026-08-14');
  let futureRange = $state('2026-08-18 – 2026-09-05');
  let pastRange = $state('2026-07-28 – 2026-08-14');
  let workTime = $state('10:00');

  const skipWeekend = (d: DisabledDateContext) => d.weekday === 0 || d.weekday === 6;
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
    <DatePicker
      label="Mulai Hari Ini & Seterusnya"
      today="2026-08-17"
      minDate="today"
      value={futureDate}
      showHint={true}
      hint="minDate='today' (17 Agu 2026 ke atas)"
      onValueChange={(v) => (futureDate = v)}
    />
    <DatePicker
      label="Hari Ini & Sebelumnya (Hari Kerja)"
      today="2026-08-17"
      maxDate="today"
      disabledDate={skipWeekend}
      value={pastDate}
      showHint={true}
      hint="maxDate='today' + skip Sabtu/Minggu"
      onValueChange={(v) => (pastDate = v)}
    />
    <DatePicker
      mode="range"
      label="Rentang Hari Ini & Seterusnya"
      today="2026-08-17"
      minDate="today"
      maxDate="2026-09-25"
      value={futureRange}
      showHint={true}
      hint="mode='range' + minDate='today' s/d 25 Sep 2026"
      onValueChange={(v) => (futureRange = v)}
    />
    <DatePicker
      mode="range"
      label="Rentang Hari Ini & Sebelumnya"
      today="2026-08-17"
      minDate="2026-07-10"
      maxDate="today"
      value={pastRange}
      showHint={true}
      hint="mode='range' + 10 Jul 2026 s/d maxDate='today'"
      onValueChange={(v) => (pastRange = v)}
    />
    <TimePicker
      label="Jam Operasional Kurir"
      format="HH:mm"
      minTime="09:00"
      maxTime="17:00"
      value={workTime}
      showHint={true}
      hint="minTime='09:00' s/d maxTime='17:00'"
      onValueChange={(v) => (workTime = v)}
    />
  </div>
  <div
    data-testid="datepicker-minmax-value"
    class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
  >
    <span>Jadwal Maju: {futureDate}</span>
    <span>Riwayat Mundur: {pastDate}</span>
    <span>Rentang Maju: {futureRange}</span>
    <span>Rentang Mundur: {pastRange}</span>
    <span>Jam Kerja: {workTime}</span>
  </div>
</div>

<script lang="ts">
  import { TimePicker, type DisabledTimeContext } from '@km-design-system/svelte';

  let singleTime = $state('10:00');
  let rangeTime = $state('09:00 – 16:00');

  const skipLunchHour = (t: DisabledTimeContext) => t.hour === 12;
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
    <TimePicker
      label="Jam Penjemputan (Single)"
      format="HH:mm"
      minTime="09:00"
      maxTime="17:00"
      disabledTime={skipLunchHour}
      value={singleTime}
      showHint={true}
      hint="09:00–17:00 (istirahat 12:00 nonaktif)"
      onValueChange={(v) => (singleTime = v)}
    />
    <TimePicker
      mode="range"
      label="Rentang Jam Operasional (Range)"
      format="HH:mm"
      minTime="08:00"
      maxTime="18:00"
      value={rangeTime}
      showHint={true}
      hint="mode='range' dibatasi 08:00 s/d 18:00"
      onValueChange={(v) => (rangeTime = v)}
    />
  </div>
  <div
    data-testid="timepicker-minmax-value"
    class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
  >
    <span>Jam Kurir: {singleTime}</span>
    <span>Rentang Shift: {rangeTime}</span>
  </div>
</div>

<script lang="ts">
  import { Button, TimePicker } from '@km-design-system/svelte';

  let range = $state('09:00 – 17:00');
  let range12h = $state('09:00 AM – 05:00 PM');
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
    <TimePicker
      mode="range"
      label="Jam Operasional (24 Jam)"
      value={range}
      showHint={true}
      hint="Pilih jam mulai (Start) dan selesai (End)"
      onValueChange={(v) => (range = v)}
    />
    <TimePicker
      mode="range"
      use12Hours={true}
      label="Slot Pengiriman (12 Jam AM/PM)"
      value={range12h}
      showHint={true}
      hint="Mode range dengan format 12 jam"
      onValueChange={(v) => (range12h = v)}
    />
  </div>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
    <Button size="small" variant="outline" onClick={() => (range = '08:00 – 16:00')}>
      Shift Pagi (08:00 – 16:00)
    </Button>
    <Button size="small" variant="outline" onClick={() => (range = '13:00 – 21:00')}>
      Shift Sore (13:00 – 21:00)
    </Button>
    <span data-testid="timepicker-range-value" class="kd:text-sm kd:text-foreground-muted">
      Rentang: {range} | 12h: {range12h}
    </span>
  </div>
</div>

<script lang="ts">
  import { TimePicker } from '@km-design-system/svelte';

  let time = $state('');
</script>

<div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
  <TimePicker
    label="Jam Penjemputan"
    placeholder="Pilih jam"
    value={time}
    onValueChange={(v) => (time = v)}
  />
  <span data-testid="timepicker-value" class="kd:text-sm kd:text-foreground-muted">
    Jam: {time || '(belum dipilih)'}
  </span>
</div>

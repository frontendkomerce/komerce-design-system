<script lang="ts">
  import { DatePicker } from '@km-design-system/svelte';

  let date = $state('');
</script>

<div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
  <DatePicker
    label="Tanggal Penjemputan"
    placeholder="Pilih tanggal"
    value={date}
    onValueChange={(v) => (date = v)}
  />
  <span data-testid="datepicker-value" class="kd:text-sm kd:text-foreground-muted">
    Tanggal: {date || '(belum dipilih)'}
  </span>
</div>

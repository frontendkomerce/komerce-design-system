<script lang="ts">
  import { DatePicker, SwitchButton, type DatePickerFormatArg } from '@km-design-system/svelte';

  let date = $state('2026-08-17');
  let compactFormat = $state(false);

  const formatDisplay = (d: DatePickerFormatArg) =>
    d.hasValue
      ? compactFormat
        ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year}`
        : `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})`
      : '';

  const formatHint = (d: DatePickerFormatArg) =>
    d.hasValue
      ? `Jadwal kurir: ${d.iso} (${compactFormat ? 'format ringkas DD/MM/YYYY' : 'format lengkap'})`
      : 'Pilih tanggal penjemputan.';
</script>

<div class="kd:flex kd:max-w-xl kd:flex-col kd:gap-3">
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
    <DatePicker
      label="Tanggal Penjemputan Kustom"
      value={date}
      showHint={true}
      displayValue={formatDisplay}
      hint={formatHint}
      onValueChange={(v) => (date = v)}
    />
  </div>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <SwitchButton size="small" checked={compactFormat} onCheckedChange={(v) => (compactFormat = v)}>
      Format Ringkas (DD/MM/YYYY)
    </SwitchButton>
    <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
      Jadwal: {date} ({compactFormat ? 'ringkas' : 'lengkap'})
    </span>
  </div>
</div>

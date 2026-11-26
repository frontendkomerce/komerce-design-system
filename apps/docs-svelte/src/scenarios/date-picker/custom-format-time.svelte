<script lang="ts">
  import { DatePicker, SwitchButton, TimePicker, type DatePickerFormatArg } from '@komerce-design/svelte';

  let date = $state('2026-08-17');
  let time = $state('14:30');
  let showTime = $state(true);

  const formatDisplay = (d: DatePickerFormatArg) =>
    d.hasValue ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})` : '';

  const formatHint = (d: DatePickerFormatArg) =>
    d.hasValue
      ? `Jadwal kurir: ${d.iso}${showTime ? ` pukul ${time} WIB` : ' (tanpa jam spesifik)'}`
      : 'Pilih tanggal dan waktu penjemputan.';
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
    {#if showTime}
      <TimePicker
        label="Jam Penjemputan"
        format="HH:mm"
        editable={true}
        value={time}
        onValueChange={(v) => (time = v)}
      />
    {/if}
  </div>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <SwitchButton size="small" checked={showTime} onCheckedChange={(v) => (showTime = v)}>
      Sertakan Jam Penjemputan (showTime)
    </SwitchButton>
    <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
      Jadwal: {date}{showTime ? ` ${time} WIB` : ''}
    </span>
  </div>
</div>

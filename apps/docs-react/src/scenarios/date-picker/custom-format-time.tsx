import React, { useState } from 'react';
import { DatePicker, SwitchButton, type DatePickerFormatArg } from '@km-design-system/react';

export default function ReactDatePickerCustomFormatTimeScenario() {
  const [date, setDate] = useState('2026-08-17');
  const [compactFormat, setCompactFormat] = useState(false);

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

  return (
    <div className="kd:flex kd:max-w-xl kd:flex-col kd:gap-3">
      <div className="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <DatePicker
          label="Tanggal Penjemputan Kustom"
          value={date}
          showHint
          displayValue={formatDisplay}
          hint={formatHint}
          onValueChange={setDate}
        />
      </div>
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
        <SwitchButton size="small" checked={compactFormat} onCheckedChange={setCompactFormat}>
          Format Ringkas (DD/MM/YYYY)
        </SwitchButton>
        <span data-testid="datepicker-format-value" className="kd:text-sm kd:text-foreground-muted">
          Jadwal: {date} ({compactFormat ? 'ringkas' : 'lengkap'})
        </span>
      </div>
    </div>
  );
}

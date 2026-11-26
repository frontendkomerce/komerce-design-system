import React, { useState } from 'react';
import { DatePicker, SwitchButton, TimePicker, type DatePickerFormatArg } from '@komerce-design/react';

export default function ReactDatePickerCustomFormatTimeScenario() {
  const [date, setDate] = useState('2026-08-17');
  const [time, setTime] = useState('14:30');
  const [showTime, setShowTime] = useState(true);

  const formatDisplay = (d: DatePickerFormatArg) =>
    d.hasValue ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})` : '';

  const formatHint = (d: DatePickerFormatArg) =>
    d.hasValue
      ? `Jadwal kurir: ${d.iso}${showTime ? ` pukul ${time} WIB` : ' (tanpa jam spesifik)'}`
      : 'Pilih tanggal dan waktu penjemputan.';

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
        {showTime && (
          <TimePicker
            label="Jam Penjemputan"
            format="HH:mm"
            editable
            value={time}
            onValueChange={setTime}
          />
        )}
      </div>
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
        <SwitchButton size="small" checked={showTime} onCheckedChange={setShowTime}>
          Sertakan Jam Penjemputan (showTime)
        </SwitchButton>
        <span data-testid="datepicker-format-value" className="kd:text-sm kd:text-foreground-muted">
          Jadwal: {date}{showTime ? ` ${time} WIB` : ''}
        </span>
      </div>
    </div>
  );
}

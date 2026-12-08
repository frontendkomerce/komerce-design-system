import React, { useState } from 'react';
import { DatePicker } from '@km-design-system/react';

export default function ReactDatePickerBasicScenario() {
  const [date, setDate] = useState('');

  return (
    <div className="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <DatePicker
        label="Tanggal Penjemputan"
        placeholder="Pilih tanggal"
        value={date}
        onValueChange={setDate}
      />
      <span data-testid="datepicker-value" className="kd:text-sm kd:text-foreground-muted">
        Tanggal: {date || '(belum dipilih)'}
      </span>
    </div>
  );
}

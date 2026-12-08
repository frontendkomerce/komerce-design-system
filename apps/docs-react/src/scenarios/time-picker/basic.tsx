import React, { useState } from 'react';
import { TimePicker } from '@km-design-system/react';

export default function ReactTimePickerBasicScenario() {
  const [time, setTime] = useState('');

  return (
    <div className="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <TimePicker
        label="Jam Penjemputan"
        placeholder="Pilih jam"
        value={time}
        onValueChange={setTime}
      />
      <span data-testid="timepicker-value" className="kd:text-sm kd:text-foreground-muted">
        Jam: {time || '(belum dipilih)'}
      </span>
    </div>
  );
}

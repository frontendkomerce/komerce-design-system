import React, { useState } from 'react';
import { Button, TimePicker } from '@km-design-system/react';

export default function ReactTimePickerRangeScenario() {
  const [range, setRange] = useState('09:00 – 17:00');
  const [range12h, setRange12h] = useState('09:00 AM – 05:00 PM');

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <TimePicker
          mode="range"
          label="Jam Operasional (24 Jam)"
          value={range}
          showHint
          hint="Pilih jam mulai (Start) dan selesai (End)"
          onValueChange={setRange}
        />
        <TimePicker
          mode="range"
          use12Hours
          label="Slot Pengiriman (12 Jam AM/PM)"
          value={range12h}
          showHint
          hint="Mode range dengan format 12 jam"
          onValueChange={setRange12h}
        />
      </div>
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <Button size="small" variant="outline" onClick={() => setRange('08:00 – 16:00')}>
          Shift Pagi (08:00 – 16:00)
        </Button>
        <Button size="small" variant="outline" onClick={() => setRange('13:00 – 21:00')}>
          Shift Sore (13:00 – 21:00)
        </Button>
        <span data-testid="timepicker-range-value" className="kd:text-sm kd:text-foreground-muted">
          Rentang: {range} | 12h: {range12h}
        </span>
      </div>
    </div>
  );
}

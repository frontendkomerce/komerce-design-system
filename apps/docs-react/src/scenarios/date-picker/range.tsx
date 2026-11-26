import React, { useState } from 'react';
import { Button, DatePicker } from '@komerce-design/react';

export default function ReactDatePickerRangeScenario() {
  const [range, setRange] = useState('2026-08-10 – 2026-08-17');

  return (
    <div className="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <DatePicker
        mode="range"
        label="Periode Laporan Pengiriman"
        placeholder="Pilih rentang tanggal"
        year={2026}
        month={8}
        value={range}
        showHint
        onValueChange={setRange}
      />
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <Button size="small" variant="outline" onClick={() => setRange('2026-08-01 – 2026-08-07')}>
          Minggu ke-1 Agu
        </Button>
        <Button size="small" variant="outline" onClick={() => setRange('2026-08-10 – 2026-08-20')}>
          10–20 Agu 2026
        </Button>
      </div>
      <span data-testid="datepicker-range-value" className="kd:text-sm kd:text-foreground-muted">
        Rentang: {range || '(belum dipilih)'}
      </span>
    </div>
  );
}

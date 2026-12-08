import React, { useState } from 'react';
import { DatePicker } from '@km-design-system/react';

export default function ReactDatePickerMonthYearScenario() {
  const [monthVal, setMonthVal] = useState('2026-08');
  const [yearVal, setYearVal] = useState('2026');

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <div className="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <DatePicker
          mode="month"
          label="Periode BulanRekap"
          year={2026}
          value={monthVal}
          showHint
          onValueChange={setMonthVal}
        />
        <DatePicker
          mode="year"
          label="Tahun Fiskal"
          minYear={2020}
          maxYear={2029}
          yearGridTitle="Pilih Tahun Fiskal"
          value={yearVal}
          showHint
          onValueChange={setYearVal}
        />
      </div>
      <div className="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted">
        <span data-testid="datepicker-month-value">Bulan: {monthVal}</span>
        <span data-testid="datepicker-year-value">Tahun: {yearVal}</span>
      </div>
    </div>
  );
}

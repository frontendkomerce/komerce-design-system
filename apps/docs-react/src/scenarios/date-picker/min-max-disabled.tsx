import React, { useState } from 'react';
import { DatePicker, TimePicker, type DisabledDateContext } from '@komerce-design/react';

export default function ReactDatePickerMinMaxDisabledScenario() {
  const [futureDate, setFutureDate] = useState('2026-08-18');
  const [pastDate, setPastDate] = useState('2026-08-14');
  const [futureRange, setFutureRange] = useState('2026-08-18 – 2026-09-05');
  const [pastRange, setPastRange] = useState('2026-07-28 – 2026-08-14');
  const [workTime, setWorkTime] = useState('10:00');

  const skipWeekend = (d: DisabledDateContext) => d.weekday === 0 || d.weekday === 6;

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <DatePicker
          label="Mulai Hari Ini & Seterusnya"
          today="2026-08-17"
          minDate="today"
          value={futureDate}
          showHint
          hint="minDate='today' (17 Agu 2026 ke atas)"
          onValueChange={setFutureDate}
        />
        <DatePicker
          label="Hari Ini & Sebelumnya (Hari Kerja)"
          today="2026-08-17"
          maxDate="today"
          disabledDate={skipWeekend}
          value={pastDate}
          showHint
          hint="maxDate='today' + skip Sabtu/Minggu"
          onValueChange={setPastDate}
        />
        <DatePicker
          mode="range"
          label="Rentang Hari Ini & Seterusnya"
          today="2026-08-17"
          minDate="today"
          maxDate="2026-09-25"
          value={futureRange}
          showHint
          hint="mode='range' + minDate='today' s/d 25 Sep 2026"
          onValueChange={setFutureRange}
        />
        <DatePicker
          mode="range"
          label="Rentang Hari Ini & Sebelumnya"
          today="2026-08-17"
          minDate="2026-07-10"
          maxDate="today"
          value={pastRange}
          showHint
          hint="mode='range' + 10 Jul 2026 s/d maxDate='today'"
          onValueChange={setPastRange}
        />
        <TimePicker
          label="Jam Operasional Kurir"
          format="HH:mm"
          minTime="09:00"
          maxTime="17:00"
          value={workTime}
          showHint
          hint="minTime='09:00' s/d maxTime='17:00'"
          onValueChange={setWorkTime}
        />
      </div>
      <div
        data-testid="datepicker-minmax-value"
        className="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
      >
        <span>Jadwal Maju: {futureDate}</span>
        <span>Riwayat Mundur: {pastDate}</span>
        <span>Rentang Maju: {futureRange}</span>
        <span>Rentang Mundur: {pastRange}</span>
        <span>Jam Kerja: {workTime}</span>
      </div>
    </div>
  );
}

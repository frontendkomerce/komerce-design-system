import { Component } from '@angular/core';
import { DatePickerModule, TimePickerModule, type DisabledDateContext } from '@komerce-design/angular';

@Component({
  selector: 'scenario-date-picker-min-max-disabled',
  standalone: true,
  imports: [DatePickerModule, TimePickerModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <kd-date-picker
          label="Mulai Hari Ini & Seterusnya"
          today="2026-08-17"
          minDate="today"
          [value]="futureDate"
          [showHint]="true"
          hint="minDate='today' (17 Agu 2026 ke atas)"
          (onValueChange)="futureDate = $event"
        ></kd-date-picker>
        <kd-date-picker
          label="Hari Ini & Sebelumnya (Hari Kerja)"
          today="2026-08-17"
          maxDate="today"
          [disabledDate]="skipWeekend"
          [value]="pastDate"
          [showHint]="true"
          hint="maxDate='today' + skip Sabtu/Minggu"
          (onValueChange)="pastDate = $event"
        ></kd-date-picker>
        <kd-time-picker
          label="Jam Operasional Kurir"
          format="HH:mm"
          minTime="09:00"
          maxTime="17:00"
          [value]="workTime"
          [showHint]="true"
          hint="minTime='09:00' s/d maxTime='17:00'"
          (onValueChange)="workTime = $event"
        ></kd-time-picker>
      </div>
      <div
        data-testid="datepicker-minmax-value"
        class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
      >
        <span>Jadwal Maju: {{ futureDate }}</span>
        <span>Riwayat Mundur: {{ pastDate }}</span>
        <span>Jam Kerja: {{ workTime }}</span>
      </div>
    </div>
  `,
})
export class DatePickerMinMaxDisabledScenarioComponent {
  futureDate = '2026-08-18';
  pastDate = '2026-08-14';
  workTime = '10:00';

  skipWeekend = (d: DisabledDateContext) => d.weekday === 0 || d.weekday === 6;
}
export default DatePickerMinMaxDisabledScenarioComponent;

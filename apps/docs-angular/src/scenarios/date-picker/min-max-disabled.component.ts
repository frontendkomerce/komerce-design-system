import { Component } from '@angular/core';
import { DatePickerModule, type DisabledDateContext } from '@km-design-system/angular';

@Component({
  selector: 'scenario-date-picker-min-max-disabled',
  standalone: true,
  imports: [DatePickerModule],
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
        <kd-date-picker
          mode="range"
          label="Rentang Hari Ini & Seterusnya"
          today="2026-08-17"
          minDate="today"
          maxDate="2026-09-25"
          [value]="futureRange"
          [showHint]="true"
          hint="mode='range' + minDate='today' s/d 25 Sep 2026"
          (onValueChange)="futureRange = $event"
        ></kd-date-picker>
        <kd-date-picker
          mode="range"
          label="Rentang Hari Ini & Sebelumnya"
          today="2026-08-17"
          minDate="2026-07-10"
          maxDate="today"
          [value]="pastRange"
          [showHint]="true"
          hint="mode='range' + 10 Jul 2026 s/d maxDate='today'"
          (onValueChange)="pastRange = $event"
        ></kd-date-picker>
      </div>
      <div
        data-testid="datepicker-minmax-value"
        class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
      >
        <span>Jadwal Maju: {{ futureDate }}</span>
        <span>Riwayat Mundur: {{ pastDate }}</span>
        <span>Rentang Maju: {{ futureRange }}</span>
        <span>Rentang Mundur: {{ pastRange }}</span>
      </div>
    </div>
  `,
})
export class DatePickerMinMaxDisabledScenarioComponent {
  futureDate = '2026-08-18';
  pastDate = '2026-08-14';
  futureRange = '2026-08-18 – 2026-09-05';
  pastRange = '2026-07-28 – 2026-08-14';

  skipWeekend = (d: DisabledDateContext) => d.weekday === 0 || d.weekday === 6;
}
export default DatePickerMinMaxDisabledScenarioComponent;

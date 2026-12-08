import { Component } from '@angular/core';
import { DatePickerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-date-picker-month-year',
  standalone: true,
  imports: [DatePickerModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <kd-date-picker
          mode="month"
          label="Periode Bulan Rekap"
          [year]="2026"
          [value]="monthVal"
          [showHint]="true"
          (onValueChange)="monthVal = $event"
        ></kd-date-picker>
        <kd-date-picker
          mode="year"
          label="Tahun Fiskal"
          [minYear]="2020"
          [maxYear]="2029"
          yearGridTitle="Pilih Tahun Fiskal"
          [value]="yearVal"
          [showHint]="true"
          (onValueChange)="yearVal = $event"
        ></kd-date-picker>
      </div>
      <div class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted">
        <span data-testid="datepicker-month-value">Bulan: {{ monthVal }}</span>
        <span data-testid="datepicker-year-value">Tahun: {{ yearVal }}</span>
      </div>
    </div>
  `,
})
export class DatePickerMonthYearScenarioComponent {
  monthVal = '2026-08';
  yearVal = '2026';
}
export default DatePickerMonthYearScenarioComponent;

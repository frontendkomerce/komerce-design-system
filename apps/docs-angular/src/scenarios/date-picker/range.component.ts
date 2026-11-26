import { Component } from '@angular/core';
import { ButtonModule, DatePickerModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-date-picker-range',
  standalone: true,
  imports: [ButtonModule, DatePickerModule],
  template: `
    <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <kd-date-picker
        mode="range"
        label="Periode Laporan Pengiriman"
        placeholder="Pilih rentang tanggal"
        [year]="2026"
        [month]="8"
        [value]="range"
        [showHint]="true"
        (onValueChange)="range = $event"
      ></kd-date-picker>
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <kd-button size="small" variant="outline" (onClick)="range = '2026-08-01 – 2026-08-07'">
          Minggu ke-1 Agu
        </kd-button>
        <kd-button size="small" variant="outline" (onClick)="range = '2026-08-10 – 2026-08-20'">
          10–20 Agu 2026
        </kd-button>
      </div>
      <span data-testid="datepicker-range-value" class="kd:text-sm kd:text-foreground-muted">
        Rentang: {{ range || '(belum dipilih)' }}
      </span>
    </div>
  `,
})
export class DatePickerRangeScenarioComponent {
  range = '2026-08-10 – 2026-08-17';
}
export default DatePickerRangeScenarioComponent;

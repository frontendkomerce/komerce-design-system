import { Component } from '@angular/core';
import {
  DatePickerModule,
  SwitchButtonModule,
  type DatePickerFormatArg,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-date-picker-custom-format-time',
  standalone: true,
  imports: [DatePickerModule, SwitchButtonModule],
  template: `
    <div class="kd:flex kd:max-w-xl kd:flex-col kd:gap-3">
      <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <kd-date-picker
          label="Tanggal Penjemputan Kustom"
          [value]="date"
          [showHint]="true"
          [displayValue]="formatDisplay"
          [hint]="formatHint"
          (onValueChange)="date = $event"
        ></kd-date-picker>
      </div>
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
        <kd-switch-button
          size="small"
          [checked]="compactFormat"
          (onCheckedChange)="compactFormat = $event"
        >
          Format Ringkas (DD/MM/YYYY)
        </kd-switch-button>
        <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
          Jadwal: {{ date }} ({{ compactFormat ? 'ringkas' : 'lengkap' }})
        </span>
      </div>
    </div>
  `,
})
export class DatePickerCustomFormatTimeScenarioComponent {
  date = '2026-08-17';
  compactFormat = false;

  formatDisplay = (d: DatePickerFormatArg) =>
    d.hasValue
      ? this.compactFormat
        ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year}`
        : `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})`
      : '';

  formatHint = (d: DatePickerFormatArg) =>
    d.hasValue
      ? `Jadwal kurir: ${d.iso} (${this.compactFormat ? 'format ringkas DD/MM/YYYY' : 'format lengkap'})`
      : 'Pilih tanggal penjemputan.';
}
export default DatePickerCustomFormatTimeScenarioComponent;

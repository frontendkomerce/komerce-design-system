import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  DatePickerModule,
  SwitchButtonModule,
  TimePickerModule,
  type DatePickerFormatArg,
} from '@komerce-design/angular';

@Component({
  selector: 'scenario-date-picker-custom-format-time',
  standalone: true,
  imports: [CommonModule, DatePickerModule, SwitchButtonModule, TimePickerModule],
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
        <kd-time-picker
          *ngIf="showTime"
          label="Jam Penjemputan"
          format="HH:mm"
          [editable]="true"
          [value]="time"
          (onValueChange)="time = $event"
        ></kd-time-picker>
      </div>
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
        <kd-switch-button
          size="small"
          [checked]="showTime"
          (onCheckedChange)="showTime = $event"
        >
          Sertakan Jam Penjemputan (showTime)
        </kd-switch-button>
        <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
          Jadwal: {{ date }}{{ showTime ? ' ' + time + ' WIB' : '' }}
        </span>
      </div>
    </div>
  `,
})
export class DatePickerCustomFormatTimeScenarioComponent {
  date = '2026-08-17';
  time = '14:30';
  showTime = true;

  formatDisplay = (d: DatePickerFormatArg) =>
    d.hasValue
      ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})`
      : '';

  formatHint = (d: DatePickerFormatArg) =>
    d.hasValue
      ? `Jadwal kurir: ${d.iso}${this.showTime ? ` pukul ${this.time} WIB` : ' (tanpa jam spesifik)'}`
      : 'Pilih tanggal dan waktu penjemputan.';
}
export default DatePickerCustomFormatTimeScenarioComponent;

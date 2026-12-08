import { Component } from '@angular/core';
import { DatePickerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-date-picker-basic',
  standalone: true,
  imports: [DatePickerModule],
  template: `
    <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <kd-date-picker
        label="Tanggal Penjemputan"
        placeholder="Pilih tanggal"
        [value]="date"
        (onValueChange)="date = $event"
      ></kd-date-picker>
      <span data-testid="datepicker-value" class="kd:text-sm kd:text-foreground-muted">
        Tanggal: {{ date || '(belum dipilih)' }}
      </span>
    </div>
  `,
})
export class DatePickerBasicScenarioComponent {
  date = '';
}
export default DatePickerBasicScenarioComponent;

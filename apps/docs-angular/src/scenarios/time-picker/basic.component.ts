import { Component } from '@angular/core';
import { TimePickerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-time-picker-basic',
  standalone: true,
  imports: [TimePickerModule],
  template: `
    <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <kd-time-picker
        label="Jam Penjemputan"
        placeholder="Pilih jam"
        [value]="time"
        (onValueChange)="time = $event"
      ></kd-time-picker>
      <span data-testid="timepicker-value" class="kd:text-sm kd:text-foreground-muted">
        Jam: {{ time || '(belum dipilih)' }}
      </span>
    </div>
  `,
})
export class TimePickerBasicScenarioComponent {
  time = '';
}
export default TimePickerBasicScenarioComponent;

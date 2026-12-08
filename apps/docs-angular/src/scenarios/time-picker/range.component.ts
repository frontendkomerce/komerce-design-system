import { Component } from '@angular/core';
import { ButtonModule, TimePickerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-time-picker-range',
  standalone: true,
  imports: [ButtonModule, TimePickerModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <kd-time-picker
          mode="range"
          label="Jam Operasional (24 Jam)"
          [value]="range"
          [showHint]="true"
          hint="Pilih jam mulai (Start) dan selesai (End)"
          (onValueChange)="range = $event"
        ></kd-time-picker>
        <kd-time-picker
          mode="range"
          [use12Hours]="true"
          label="Slot Pengiriman (12 Jam AM/PM)"
          [value]="range12h"
          [showHint]="true"
          hint="Mode range dengan format 12 jam"
          (onValueChange)="range12h = $event"
        ></kd-time-picker>
      </div>
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <kd-button size="small" variant="outline" (onClick)="range = '08:00 – 16:00'">
          Shift Pagi (08:00 – 16:00)
        </kd-button>
        <kd-button size="small" variant="outline" (onClick)="range = '13:00 – 21:00'">
          Shift Sore (13:00 – 21:00)
        </kd-button>
        <span data-testid="timepicker-range-value" class="kd:text-sm kd:text-foreground-muted">
          Rentang: {{ range }} | 12h: {{ range12h }}
        </span>
      </div>
    </div>
  `,
})
export class TimePickerRangeScenarioComponent {
  range = '09:00 – 17:00';
  range12h = '09:00 AM – 05:00 PM';
}
export default TimePickerRangeScenarioComponent;

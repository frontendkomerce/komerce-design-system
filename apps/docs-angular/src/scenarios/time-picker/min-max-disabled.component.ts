import { Component } from '@angular/core';
import { TimePickerModule, type DisabledTimeContext } from '@km-design-system/angular';

@Component({
  selector: 'scenario-time-picker-min-max-disabled',
  standalone: true,
  imports: [TimePickerModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
        <kd-time-picker
          label="Jam Penjemputan (Single)"
          format="HH:mm"
          minTime="09:00"
          maxTime="17:00"
          [disabledTime]="skipLunchHour"
          [value]="singleTime"
          [showHint]="true"
          hint="09:00–17:00 (istirahat 12:00 nonaktif)"
          (onValueChange)="singleTime = $event"
        ></kd-time-picker>
        <kd-time-picker
          mode="range"
          label="Rentang Jam Operasional (Range)"
          format="HH:mm"
          minTime="08:00"
          maxTime="18:00"
          [value]="rangeTime"
          [showHint]="true"
          hint="mode='range' dibatasi 08:00 s/d 18:00"
          (onValueChange)="rangeTime = $event"
        ></kd-time-picker>
      </div>
      <div
        data-testid="timepicker-minmax-value"
        class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
      >
        <span>Jam Kurir: {{ singleTime }}</span>
        <span>Rentang Shift: {{ rangeTime }}</span>
      </div>
    </div>
  `,
})
export class TimePickerMinMaxDisabledScenarioComponent {
  singleTime = '10:00';
  rangeTime = '09:00 – 16:00';

  skipLunchHour = (t: DisabledTimeContext) => t.hour === 12;
}
export default TimePickerMinMaxDisabledScenarioComponent;

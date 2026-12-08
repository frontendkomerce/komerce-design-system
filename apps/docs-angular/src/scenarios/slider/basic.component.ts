import { Component } from '@angular/core';
import { SliderModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-slider-basic',
  standalone: true,
  imports: [SliderModule],
  template: `
    <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <kd-slider
        label="Batas Berat Maksimal (kg)"
        [min]="0"
        [max]="100"
        [step]="5"
        [value]="value"
        [showLabel]="true"
        [showValue]="true"
        (onValueChange)="value = $event"
      ></kd-slider>
      <span data-testid="slider-value" class="kd:text-sm kd:text-foreground-muted">
        Nilai: {{ value }} kg
      </span>
    </div>
  `,
})
export class SliderBasicScenarioComponent {
  value = 50;
}
export default SliderBasicScenarioComponent;

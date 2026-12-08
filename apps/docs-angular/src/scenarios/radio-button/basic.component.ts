import { Component } from '@angular/core';
import { RadioButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-radio-button-basic',
  standalone: true,
  imports: [RadioButtonModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <div class="kd:flex kd:flex-col kd:gap-2">
        <kd-radio-button name="courier-angular" value="jne" [checked]="courier === 'jne'" (onChange)="courier = $event">
          JNE Reguler
        </kd-radio-button>
        <kd-radio-button name="courier-angular" value="sicepat" [checked]="courier === 'sicepat'" (onChange)="courier = $event">
          SiCepat Express
        </kd-radio-button>
        <kd-radio-button name="courier-angular" value="jnt" [checked]="courier === 'jnt'" (onChange)="courier = $event">
          J&amp;T Express
        </kd-radio-button>
      </div>
      <span data-testid="radio-selected" class="kd:text-sm kd:text-foreground-muted">
        Terpilih: {{ courier }}
      </span>
    </div>
  `,
})
export class RadioButtonBasicScenarioComponent {
  courier = 'jne';
}
export default RadioButtonBasicScenarioComponent;

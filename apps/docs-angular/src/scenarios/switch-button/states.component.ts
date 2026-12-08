import { Component } from '@angular/core';
import { SwitchButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-switch-button-states',
  standalone: true,
  imports: [SwitchButtonModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
        <kd-switch-button size="small" [checked]="true">Small</kd-switch-button>
        <kd-switch-button size="medium" [checked]="true">Medium</kd-switch-button>
        <kd-switch-button size="large" [checked]="true">Large</kd-switch-button>
      </div>
      <kd-switch-button labelPosition="left" [checked]="true">Label di kiri</kd-switch-button>
      <kd-switch-button [disabled]="true">Fitur nonaktif</kd-switch-button>
    </div>
  `,
})
export class SwitchButtonStatesScenarioComponent {}
export default SwitchButtonStatesScenarioComponent;

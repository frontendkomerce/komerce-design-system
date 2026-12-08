import { Component } from '@angular/core';
import { ToggleModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-toggle-sizes',
  standalone: true,
  imports: [ToggleModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <kd-toggle size="small">Small</kd-toggle>
      <kd-toggle size="medium" [pressed]="true">Medium</kd-toggle>
      <kd-toggle size="large">Large</kd-toggle>
      <kd-toggle [disabled]="true">Nonaktif</kd-toggle>
    </div>
  `,
})
export class ToggleSizesScenarioComponent {}
export default ToggleSizesScenarioComponent;

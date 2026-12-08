import { Component } from '@angular/core';
import { ButtonModule, TooltipModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tooltip-basic',
  standalone: true,
  imports: [ButtonModule, TooltipModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4 kd:py-4">
      <kd-tooltip text="Salin nomor resi ke clipboard" position="top">
        <kd-button variant="outline">Arahkan kursor atau fokus</kd-button>
      </kd-tooltip>
    </div>
  `,
})
export class TooltipBasicScenarioComponent {}
export default TooltipBasicScenarioComponent;

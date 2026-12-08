import { Component } from '@angular/core';
import { ButtonModule, TooltipModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tooltip-click',
  standalone: true,
  imports: [ButtonModule, TooltipModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4 kd:py-4">
      <kd-tooltip text="Klik di luar area atau tekan Escape untuk menutup" trigger="click" position="top">
        <kd-button variant="outline">Buka Tooltip (Klik)</kd-button>
      </kd-tooltip>
    </div>
  `,
})
export class TooltipClickScenarioComponent {}
export default TooltipClickScenarioComponent;

import { Component } from '@angular/core';
import { ButtonModule, TooltipModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tooltip-positions',
  standalone: true,
  imports: [ButtonModule, TooltipModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4 kd:py-4">
      <kd-tooltip text="Posisi atas" position="top">
        <kd-button variant="outline" size="small">Atas</kd-button>
      </kd-tooltip>
      <kd-tooltip text="Posisi bawah" position="bottom">
        <kd-button variant="outline" size="small">Bawah</kd-button>
      </kd-tooltip>
      <kd-tooltip text="Posisi kiri" position="left">
        <kd-button variant="outline" size="small">Kiri</kd-button>
      </kd-tooltip>
      <kd-tooltip text="Posisi kanan" position="right">
        <kd-button variant="outline" size="small">Kanan</kd-button>
      </kd-tooltip>
    </div>
  `,
})
export class TooltipPositionsScenarioComponent {}
export default TooltipPositionsScenarioComponent;

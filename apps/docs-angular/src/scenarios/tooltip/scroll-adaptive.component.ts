import { Component } from '@angular/core';
import { ButtonModule, TooltipModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tooltip-scroll-adaptive',
  standalone: true,
  imports: [ButtonModule, TooltipModule],
  template: `
    <div class="kd:h-52 kd:overflow-y-auto kd:rounded-kd-lg kd:border kd:border-border-default kd:p-4">
      <div class="kd:flex kd:h-96 kd:flex-col kd:justify-between kd:py-16">
        <div class="kd:flex kd:justify-between">
          <kd-tooltip text="Otomatis pindah sisi saat ruang di atas sempit" position="top" trigger="click">
            <kd-button variant="outline">Klik lalu scroll (Atas)</kd-button>
          </kd-tooltip>
          <kd-tooltip text="Adaptif mengikuti ruang kosong di tepi kanan" position="right" [focusable]="true">
            <span class="kd:inline-flex kd:h-8 kd:w-8 kd:items-center kd:justify-center kd:rounded-full kd:border kd:border-border-default kd:text-xs">i</span>
          </kd-tooltip>
        </div>
        <div class="kd:flex kd:justify-center">
          <kd-tooltip text="Tetap menempel mengikuti trigger saat di-scroll" position="bottom">
            <kd-button variant="outline">Hover / Fokus (Bawah)</kd-button>
          </kd-tooltip>
        </div>
      </div>
    </div>
  `,
})
export class TooltipScrollAdaptiveScenarioComponent {}
export default TooltipScrollAdaptiveScenarioComponent;

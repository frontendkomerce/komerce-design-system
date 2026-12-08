import { Component } from '@angular/core';
import { DividerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-divider-basic',
  standalone: true,
  imports: [DividerModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-col kd:gap-2">
        <span class="kd:text-sm kd:text-foreground-default">Bagian Atas</span>
        <kd-divider orientation="horizontal"></kd-divider>
        <span class="kd:text-sm kd:text-foreground-default">Bagian Bawah</span>
      </div>
      <div class="kd:flex kd:h-6 kd:items-center kd:gap-3">
        <span class="kd:text-sm">JNE</span>
        <kd-divider orientation="vertical"></kd-divider>
        <span class="kd:text-sm">SiCepat</span>
        <kd-divider orientation="vertical"></kd-divider>
        <span class="kd:text-sm">J&amp;T</span>
      </div>
    </div>
  `,
})
export class DividerBasicScenarioComponent {}
export default DividerBasicScenarioComponent;

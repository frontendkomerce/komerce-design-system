import { Component } from '@angular/core';
import { SpinnerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-spinner-basic',
  standalone: true,
  imports: [SpinnerModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-6">
      <kd-spinner ariaLabel="Memuat data">Memuat data pesanan...</kd-spinner>
    </div>
  `,
})
export class SpinnerBasicScenarioComponent {}
export default SpinnerBasicScenarioComponent;

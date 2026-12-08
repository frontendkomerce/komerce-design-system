import { Component } from '@angular/core';
import { SpinnerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-spinner-variants',
  standalone: true,
  imports: [SpinnerModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
      <kd-spinner size="12" ariaLabel="Ukuran 12"></kd-spinner>
      <kd-spinner size="16" variant="success" ariaLabel="Ukuran 16"></kd-spinner>
      <kd-spinner size="24" variant="warning" [track]="true" ariaLabel="Ukuran 24"></kd-spinner>
      <kd-spinner size="32" variant="destructive" [track]="true" ariaLabel="Ukuran 32"></kd-spinner>
    </div>
  `,
})
export class SpinnerVariantsScenarioComponent {}
export default SpinnerVariantsScenarioComponent;

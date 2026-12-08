import { Component } from '@angular/core';
import { FABModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-fab-disabled',
  standalone: true,
  imports: [FABModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4">
      <kd-fab placement="inline" [disabled]="true" ariaLabel="FAB nonaktif"></kd-fab>
      <kd-fab placement="inline" size="extended" [disabled]="true">
        Nonaktif
      </kd-fab>
    </div>
  `,
})
export class FabDisabledScenarioComponent {}
export default FabDisabledScenarioComponent;

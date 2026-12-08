import { Component } from '@angular/core';
import { FABModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-fab-variants',
  standalone: true,
  imports: [FABModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <kd-fab placement="inline" variant="primary" size="small" ariaLabel="Primary kecil"></kd-fab>
      <kd-fab placement="inline" variant="secondary" size="regular" ariaLabel="Secondary reguler"></kd-fab>
      <kd-fab placement="inline" variant="outline" size="large" ariaLabel="Outline besar"></kd-fab>
      <kd-fab placement="inline" variant="primary" size="extended">
        Tambah Pesanan
      </kd-fab>
    </div>
  `,
})
export class FabVariantsScenarioComponent {}
export default FabVariantsScenarioComponent;

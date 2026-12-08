import { Component } from '@angular/core';
import { ToggleGroupModule, ToggleModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-toggle-group-sizes',
  standalone: true,
  imports: [ToggleModule, ToggleGroupModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <kd-toggle-group size="small" ariaLabel="Ukuran small">
        <kd-toggle size="small" [pressed]="true">Kiri</kd-toggle>
        <kd-toggle size="small">Tengah</kd-toggle>
        <kd-toggle size="small">Kanan</kd-toggle>
      </kd-toggle-group>
      <kd-toggle-group size="medium" ariaLabel="Ukuran medium">
        <kd-toggle size="medium" [pressed]="true">Kiri</kd-toggle>
        <kd-toggle size="medium">Tengah</kd-toggle>
        <kd-toggle size="medium">Kanan</kd-toggle>
      </kd-toggle-group>
      <kd-toggle-group size="large" ariaLabel="Ukuran large">
        <kd-toggle size="large" [pressed]="true">Kiri</kd-toggle>
        <kd-toggle size="large">Tengah</kd-toggle>
        <kd-toggle size="large">Kanan</kd-toggle>
      </kd-toggle-group>
    </div>
  `,
})
export class ToggleGroupSizesScenarioComponent {}
export default ToggleGroupSizesScenarioComponent;

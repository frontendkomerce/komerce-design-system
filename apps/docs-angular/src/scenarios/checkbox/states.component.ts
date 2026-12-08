import { Component } from '@angular/core';
import { CheckboxModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-checkbox-states',
  standalone: true,
  imports: [CheckboxModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
        <kd-checkbox size="small" [checked]="true">Ukuran small</kd-checkbox>
        <kd-checkbox size="medium" [checked]="true">Ukuran medium</kd-checkbox>
        <kd-checkbox size="large" [checked]="true">Ukuran large</kd-checkbox>
      </div>
      <kd-checkbox [disabled]="true">Opsi tidak tersedia</kd-checkbox>
      <kd-checkbox [error]="true" errorMessage="Persetujuan ini wajib dicentang.">
        Konfirmasi pengiriman
      </kd-checkbox>
    </div>
  `,
})
export class CheckboxStatesScenarioComponent {}
export default CheckboxStatesScenarioComponent;

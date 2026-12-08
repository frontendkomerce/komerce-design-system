import { Component } from '@angular/core';
import { RadioButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-radio-button-states',
  standalone: true,
  imports: [RadioButtonModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
        <kd-radio-button name="size-angular" value="sm" size="small" [checked]="true">Small</kd-radio-button>
        <kd-radio-button name="size-angular" value="md" size="medium">Medium</kd-radio-button>
        <kd-radio-button name="size-angular" value="lg" size="large">Large</kd-radio-button>
      </div>
      <kd-radio-button name="disabled-angular" value="off" [disabled]="true">
        Kurir tidak tersedia
      </kd-radio-button>
      <kd-radio-button name="error-angular" value="err" [error]="true" errorMessage="Pilih salah satu metode pengiriman.">
        Wajib dipilih
      </kd-radio-button>
    </div>
  `,
})
export class RadioButtonStatesScenarioComponent {}
export default RadioButtonStatesScenarioComponent;

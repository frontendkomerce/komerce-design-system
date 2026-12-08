import { Component } from '@angular/core';
import { ButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-button-variants',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <div data-testid="scenario-button-variants" class="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
      <kd-button variant="primary">Utama</kd-button>
      <kd-button variant="secondary">Sekunder</kd-button>
      <kd-button variant="outline">Garis Tepi</kd-button>
      <kd-button variant="ghost">Transparan</kd-button>
      <kd-button variant="destructive">Hapus</kd-button>
      <kd-button variant="link">Tautan</kd-button>
    </div>
  `,
})
export class ButtonVariantsScenarioComponent {}
export default ButtonVariantsScenarioComponent;

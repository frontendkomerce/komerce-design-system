import { Component } from '@angular/core';
import { ButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-button-basic',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <div data-testid="scenario-button-basic" class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="primary" (onClick)="increment()">
        Simpan Perubahan
      </kd-button>
      <span data-testid="button-click-count" class="kd:text-sm kd:text-foreground-muted">
        Klik: {{ count }}
      </span>
    </div>
  `,
})
export class ButtonBasicScenarioComponent {
  count = 0;

  increment() {
    this.count += 1;
  }
}
export default ButtonBasicScenarioComponent;

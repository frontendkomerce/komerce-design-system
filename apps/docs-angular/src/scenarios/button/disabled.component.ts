import { Component } from '@angular/core';
import { ButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-button-disabled',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <div data-testid="scenario-button-disabled" class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="primary" [disabled]="true" (onClick)="increment()">
        Tidak Aktif
      </kd-button>
      <span data-testid="disabled-click-count" class="kd:text-sm kd:text-foreground-muted">
        Klik: {{ count }}
      </span>
    </div>
  `,
})
export class ButtonDisabledScenarioComponent {
  count = 0;

  increment() {
    this.count += 1;
  }
}
export default ButtonDisabledScenarioComponent;

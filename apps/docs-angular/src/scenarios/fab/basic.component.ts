import { Component } from '@angular/core';
import { FABModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-fab-basic',
  standalone: true,
  imports: [FABModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4">
      <kd-fab
        placement="inline"
        ariaLabel="Tambah produk baru"
        (onClick)="increment()"
      ></kd-fab>
      <span data-testid="fab-click-count" class="kd:text-sm kd:text-foreground-muted">
        Klik: {{ count }}
      </span>
    </div>
  `,
})
export class FabBasicScenarioComponent {
  count = 0;

  increment() {
    this.count += 1;
  }
}
export default FabBasicScenarioComponent;

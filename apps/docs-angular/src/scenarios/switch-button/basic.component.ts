import { Component } from '@angular/core';
import { SwitchButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-switch-button-basic',
  standalone: true,
  imports: [SwitchButtonModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4">
      <kd-switch-button [checked]="enabled" (onCheckedChange)="enabled = $event">
        Aktifkan notifikasi pesanan
      </kd-switch-button>
      <span data-testid="switch-status" class="kd:text-sm kd:text-foreground-muted">
        {{ enabled ? 'Aktif' : 'Nonaktif' }}
      </span>
    </div>
  `,
})
export class SwitchButtonBasicScenarioComponent {
  enabled = false;
}
export default SwitchButtonBasicScenarioComponent;

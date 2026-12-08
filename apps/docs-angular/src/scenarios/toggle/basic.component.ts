import { Component } from '@angular/core';
import { ToggleModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-toggle-basic',
  standalone: true,
  imports: [ToggleModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4">
      <kd-toggle [pressed]="pressed" (onPressedChange)="pressed = $event">
        Mode Ringkas
      </kd-toggle>
      <span data-testid="toggle-status" class="kd:text-sm kd:text-foreground-muted">
        Status: {{ pressed ? 'Aktif' : 'Nonaktif' }}
      </span>
    </div>
  `,
})
export class ToggleBasicScenarioComponent {
  pressed = false;
}
export default ToggleBasicScenarioComponent;

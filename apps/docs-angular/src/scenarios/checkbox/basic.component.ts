import { Component } from '@angular/core';
import { CheckboxModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-checkbox-basic',
  standalone: true,
  imports: [CheckboxModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-checkbox [checked]="checked" (onCheckedChange)="checked = $event">
        Setuju syarat &amp; ketentuan
      </kd-checkbox>
      <span data-testid="checkbox-status" class="kd:text-sm kd:text-foreground-muted">
        Status: {{ checked ? 'Tercentang' : 'Belum dicentang' }}
      </span>
    </div>
  `,
})
export class CheckboxBasicScenarioComponent {
  checked = false;
}
export default CheckboxBasicScenarioComponent;

import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ToggleGroupModule, ToggleModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-toggle-group-basic',
  standalone: true,
  imports: [CommonModule, ToggleModule, ToggleGroupModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-toggle-group ariaLabel="Rentang laporan">
        <kd-toggle
          *ngFor="let opt of options"
          [pressed]="period === opt"
          (onPressedChange)="period = opt"
        >
          {{ opt }}
        </kd-toggle>
      </kd-toggle-group>
      <span data-testid="toggle-group-value" class="kd:text-sm kd:text-foreground-muted">
        Periode: {{ period }}
      </span>
    </div>
  `,
})
export class ToggleGroupBasicScenarioComponent {
  options = ['Harian', 'Mingguan', 'Bulanan'];
  period = 'Harian';
}
export default ToggleGroupBasicScenarioComponent;

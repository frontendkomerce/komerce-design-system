import { Component } from '@angular/core';
import { ButtonModule, ProgressbarModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-progressbar-basic',
  standalone: true,
  imports: [ButtonModule, ProgressbarModule],
  template: `
    <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-4">
      <kd-progressbar [value]="value" label="Proses unggah produk" [showLabel]="true" [showPercentage]="true"></kd-progressbar>
      <div class="kd:flex kd:items-center kd:gap-2">
        <kd-button variant="outline" size="small" (onClick)="dec()">-20%</kd-button>
        <kd-button variant="primary" size="small" (onClick)="inc()">+20%</kd-button>
      </div>
    </div>
  `,
})
export class ProgressbarBasicScenarioComponent {
  value = 40;

  dec() {
    this.value = Math.max(0, this.value - 20);
  }

  inc() {
    this.value = Math.min(100, this.value + 20);
  }
}
export default ProgressbarBasicScenarioComponent;

import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { StepperItemModule, StepperModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-stepper-basic',
  standalone: true,
  imports: [CommonModule, StepperModule, StepperItemModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-stepper orientation="horizontal" ariaLabel="Langkah kirim paket">
        <kd-stepper-item
          *ngFor="let label of steps; let idx = index"
          [index]="idx + 1"
          [status]="idx < active ? 'completed' : idx === active ? 'active' : 'upcoming'"
          [isLast]="idx === steps.length - 1"
          (onClick)="active = idx"
        >
          {{ label }}
        </kd-stepper-item>
      </kd-stepper>
      <span data-testid="stepper-active" class="kd:text-sm kd:text-foreground-muted">
        Langkah aktif: {{ steps[active] }}
      </span>
    </div>
  `,
})
export class StepperBasicScenarioComponent {
  steps = ['Data Pengirim', 'Alamat Tujuan', 'Konfirmasi'];
  active = 1;
}
export default StepperBasicScenarioComponent;

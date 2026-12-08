import { Component } from '@angular/core';
import { InputTextModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-text-basic',
  standalone: true,
  imports: [InputTextModule],
  template: `
    <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <kd-input-text
        label="Nama Toko"
        placeholder="Masukkan nama toko"
        hint="Ditampilkan pada resi pengiriman."
        [value]="value"
        (onValueChange)="value = $event"
      ></kd-input-text>
      <span data-testid="input-text-value" class="kd:text-sm kd:text-foreground-muted">
        Nilai: {{ value || '(kosong)' }}
      </span>
    </div>
  `,
})
export class InputTextBasicScenarioComponent {
  value = '';
}
export default InputTextBasicScenarioComponent;

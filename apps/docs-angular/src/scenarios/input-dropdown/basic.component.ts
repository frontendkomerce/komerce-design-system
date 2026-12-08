import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { InputDropdownItemModule, InputDropdownModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-dropdown-basic',
  standalone: true,
  imports: [CommonModule, InputDropdownModule, InputDropdownItemModule],
  template: `
    <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <kd-input-dropdown
        label="Kurir Pengiriman"
        placeholder="Pilih kurir"
        [showSearch]="false"
        [value]="selected"
        [displayValue]="currentLabel"
        (onValueChange)="selected = $event"
      >
        <kd-input-dropdown-item
          *ngFor="let c of couriers"
          [value]="c.id"
          [selected]="c.id === selected"
        >
          {{ c.label }}
        </kd-input-dropdown-item>
      </kd-input-dropdown>
      <span data-testid="dropdown-value" class="kd:text-sm kd:text-foreground-muted">
        Terpilih: {{ selected }}
      </span>
    </div>
  `,
})
export class InputDropdownBasicScenarioComponent {
  couriers = [
    { id: 'jne', label: 'JNE Reguler' },
    { id: 'sicepat', label: 'SiCepat Express' },
    { id: 'jnt', label: 'J&T Express' },
  ];
  selected = 'jne';

  get currentLabel(): string {
    return this.couriers.find((c) => c.id === this.selected)?.label || '';
  }
}
export default InputDropdownBasicScenarioComponent;

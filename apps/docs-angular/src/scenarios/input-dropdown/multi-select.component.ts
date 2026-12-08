import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { InputDropdownItemModule, InputDropdownModule, getDropdownOptions } from '@km-design-system/angular';

const COURIERS = [
  { value: 'jne', label: 'JNE Express' },
  { value: 'jnt', label: 'J&T Express' },
  { value: 'sicepat', label: 'SiCepat' },
  { value: 'anteraja', label: 'AnterAja' },
  { value: 'ninja', label: 'Ninja Xpress' },
];

@Component({
  selector: 'scenario-input-dropdown-multi-select',
  standalone: true,
  imports: [CommonModule, InputDropdownModule, InputDropdownItemModule],
  template: `
    <div data-testid="scenario-input-dropdown-multi-select" class="kd:max-w-sm">
      <kd-input-dropdown
        label="Kurir Pengiriman (Multi-Select, max 3)"
        placeholder="Pilih kurir"
        [multiple]="true"
        [maxSelected]="3"
        maxSelectedHint="Maksimal 3 kurir dapat dipilih."
        [showSearch]="true"
        searchPlaceholder="Cari kurir..."
        [searchQuery]="query"
        [values]="selected"
        [displayValues]="displayValues"
        (onSearchChange)="query = $event"
        (onValuesChange)="selected = $event"
      >
        <kd-input-dropdown-item *ngFor="let item of filtered" [value]="item.value" [multiple]="true" [selected]="item.selected" [disabled]="item.disabled">
          {{ item.label }}
        </kd-input-dropdown-item>
      </kd-input-dropdown>
    </div>
  `,
})
export class InputDropdownMultiSelectScenarioComponent {
  selected = ['jne', 'jnt'];
  query = '';

  get filtered() {
    return getDropdownOptions(COURIERS, this.query, this.selected, 3);
  }

  get displayValues() {
    return this.selected.map((v) => ({
      value: v,
      label: COURIERS.find((c) => c.value === v)?.label || v,
    }));
  }
}

export default InputDropdownMultiSelectScenarioComponent;

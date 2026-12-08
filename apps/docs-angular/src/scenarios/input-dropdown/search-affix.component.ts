import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { InputDropdownItemModule, InputDropdownModule, getDropdownOptions } from '@km-design-system/angular';

const WAREHOUSES = [
  { value: 'jkt', label: 'Jakarta Barat — Hub Utama' },
  { value: 'bdg', label: 'Bandung — Hub Jawa Barat' },
  { value: 'sby', label: 'Surabaya — Hub Jawa Timur' },
  { value: 'pbg', label: 'Purbalingga — Komerce HQ' },
];

@Component({
  selector: 'scenario-input-dropdown-search-affix',
  standalone: true,
  imports: [CommonModule, InputDropdownModule, InputDropdownItemModule],
  template: `
    <div data-testid="scenario-input-dropdown-search-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <kd-input-dropdown
        label="Gudang Pengiriman (Search + Prefix)"
        prefix="Gudang:"
        placeholder="Pilih gudang"
        [showSearch]="true"
        searchPlaceholder="Cari kota..."
        [searchQuery]="query"
        [value]="selected"
        [displayValue]="currentLabel"
        (onSearchChange)="query = $event"
        (onValueChange)="selected = $event"
      >
        <kd-input-dropdown-item *ngFor="let item of filtered" [value]="item.value" [selected]="item.selected">
          {{ item.label }}
        </kd-input-dropdown-item>
      </kd-input-dropdown>
      <kd-input-dropdown label="Kurir (Error)" placeholder="Pilih kurir" [showSearch]="false" [error]="true" errorMessage="Kurir wajib dipilih."></kd-input-dropdown>
    </div>
  `,
})
export class InputDropdownSearchAffixScenarioComponent {
  selected = 'pbg';
  query = '';

  get filtered() {
    return getDropdownOptions(WAREHOUSES, this.query, this.selected);
  }

  get currentLabel(): string {
    return WAREHOUSES.find((w) => w.value === this.selected)?.label || '';
  }
}

export default InputDropdownSearchAffixScenarioComponent;

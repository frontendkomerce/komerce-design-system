import React, { useState } from 'react';
import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/react';

const WAREHOUSES = [
  { value: 'jkt', label: 'Jakarta Barat — Hub Utama' },
  { value: 'bdg', label: 'Bandung — Hub Jawa Barat' },
  { value: 'sby', label: 'Surabaya — Hub Jawa Timur' },
  { value: 'pbg', label: 'Purbalingga — Komerce HQ' },
];

export default function ReactInputDropdownSearchAffixScenario() {
  const [selected, setSelected] = useState('pbg');
  const [query, setQuery] = useState('');
  const filtered = getDropdownOptions(WAREHOUSES, query, selected);

  return (
    <div data-testid="scenario-input-dropdown-search-affix" className="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <InputDropdown
        label="Gudang Pengiriman (Search + Prefix)"
        prefix="Gudang:"
        placeholder="Pilih gudang"
        showSearch
        searchPlaceholder="Cari kota..."
        searchQuery={query}
        value={selected}
        displayValue={WAREHOUSES.find((w) => w.value === selected)?.label || ''}
        onSearchChange={setQuery}
        onValueChange={setSelected}
      >
        {filtered.map((item) => (
          <InputDropdownItem key={item.value} value={item.value} selected={item.selected}>
            {item.label}
          </InputDropdownItem>
        ))}
      </InputDropdown>
      <InputDropdown
        label="Kurir (Error)"
        placeholder="Pilih kurir"
        showSearch={false}
        error
        errorMessage="Kurir wajib dipilih."
      />
    </div>
  );
}

import React, { useState } from 'react';
import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/react';

const COURIERS = [
  { value: 'jne', label: 'JNE Express' },
  { value: 'jnt', label: 'J&T Express' },
  { value: 'sicepat', label: 'SiCepat' },
  { value: 'anteraja', label: 'AnterAja' },
  { value: 'ninja', label: 'Ninja Xpress' },
];

export default function ReactInputDropdownMultiSelectScenario() {
  const [selected, setSelected] = useState<string[]>(['jne', 'jnt']);
  const [query, setQuery] = useState('');
  const filtered = getDropdownOptions(COURIERS, query, selected, 3);
  const displayValues = selected.map((v) => ({
    value: v,
    label: COURIERS.find((c) => c.value === v)?.label || v,
  }));

  return (
    <div data-testid="scenario-input-dropdown-multi-select" className="kd:max-w-sm">
      <InputDropdown
        label="Kurir Pengiriman (Multi-Select, max 3)"
        placeholder="Pilih kurir"
        multiple
        maxSelected={3}
        maxSelectedHint="Maksimal 3 kurir dapat dipilih."
        showSearch
        searchPlaceholder="Cari kurir..."
        searchQuery={query}
        values={selected}
        displayValues={displayValues}
        onSearchChange={setQuery}
        onValuesChange={setSelected}
      >
        {filtered.map((item) => (
          <InputDropdownItem key={item.value} value={item.value} multiple selected={item.selected} disabled={item.disabled}>
            {item.label}
          </InputDropdownItem>
        ))}
      </InputDropdown>
    </div>
  );
}

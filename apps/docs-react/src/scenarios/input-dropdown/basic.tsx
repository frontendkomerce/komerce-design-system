import React, { useState } from 'react';
import { InputDropdown, InputDropdownItem } from '@km-design-system/react';

const COURIERS = [
  { id: 'jne', label: 'JNE Reguler' },
  { id: 'sicepat', label: 'SiCepat Express' },
  { id: 'jnt', label: 'J&T Express' },
];

export default function ReactInputDropdownBasicScenario() {
  const [selected, setSelected] = useState('jne');
  const currentLabel = COURIERS.find((c) => c.id === selected)?.label || '';

  return (
    <div className="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <InputDropdown
        label="Kurir Pengiriman"
        placeholder="Pilih kurir"
        showSearch={false}
        value={selected}
        displayValue={currentLabel}
        onValueChange={setSelected}
      >
        {COURIERS.map((c) => (
          <InputDropdownItem key={c.id} value={c.id} selected={c.id === selected}>
            {c.label}
          </InputDropdownItem>
        ))}
      </InputDropdown>
      <span data-testid="dropdown-value" className="kd:text-sm kd:text-foreground-muted">
        Terpilih: {selected}
      </span>
    </div>
  );
}

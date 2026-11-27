import React, { useState } from 'react';
import { InputText } from '@komerce-design/react';

export default function ReactInputTextBasicScenario() {
  const [value, setValue] = useState('');

  return (
    <div className="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
      <InputText
        label="Nama Toko"
        placeholder="Masukkan nama toko"
        hint="Ditampilkan pada resi pengiriman."
        value={value}
        onValueChange={setValue}
      />
      <span data-testid="input-text-value" className="kd:text-sm kd:text-foreground-muted">
        Nilai: {value || '(kosong)'}
      </span>
    </div>
  );
}

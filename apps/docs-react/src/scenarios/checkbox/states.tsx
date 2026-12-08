import React from 'react';
import { Checkbox } from '@km-design-system/react';

export default function ReactCheckboxStatesScenario() {
  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
        <Checkbox size="small" checked>Ukuran small</Checkbox>
        <Checkbox size="medium" checked>Ukuran medium</Checkbox>
        <Checkbox size="large" checked>Ukuran large</Checkbox>
      </div>
      <Checkbox disabled>Opsi tidak tersedia</Checkbox>
      <Checkbox error errorMessage="Persetujuan ini wajib dicentang.">
        Konfirmasi pengiriman
      </Checkbox>
    </div>
  );
}

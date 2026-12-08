import React, { useState } from 'react';
import { InputText } from '@km-design-system/react';

export default function ReactInputTextStatesScenario() {
  const [sku, setSku] = useState('KMC-2026');

  return (
    <div data-testid="scenario-input-text-states" className="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <InputText
        label="Kode SKU (Ikon & Counter)"
        showLeftIcon
        showCharacterCount
        maxLength={32}
        hint="Huruf besar dan angka."
        value={sku}
        onValueChange={setSku}
      />
      <InputText
        label="Validasi Async"
        validating
        value="toko_baru"
        hint="Memeriksa ketersediaan nama..."
      />
      <InputText
        label="State Error"
        error
        errorMessage="Email sudah terdaftar."
        value="budi@komerce.id"
      />
      <InputText
        label="Nonaktif & Hanya Baca"
        disabled
        value="ID-LOCKED-001"
        hint="Tidak dapat diubah."
      />
    </div>
  );
}

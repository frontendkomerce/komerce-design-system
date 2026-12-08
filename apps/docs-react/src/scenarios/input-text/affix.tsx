import React, { useState } from 'react';
import { InputText } from '@km-design-system/react';

export default function ReactInputTextAffixScenario() {
  const [price, setPrice] = useState('150000');
  const [phone, setPhone] = useState('81234567890');
  const [weight, setWeight] = useState('2.5');
  const [subdomain, setSubdomain] = useState('tokomaju');

  return (
    <div data-testid="scenario-input-text-affix" className="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <InputText
        label="Harga Produk"
        type="number"
        prefix="Rp"
        suffix="IDR"
        placeholder="0"
        showHint={false}
        value={price}
        onValueChange={setPrice}
      />
      <InputText
        label="Nomor WhatsApp"
        type="tel"
        prefix="+62"
        placeholder="812xxxx"
        showHint={false}
        value={phone}
        onValueChange={setPhone}
      />
      <InputText
        label="Berat Paket"
        type="number"
        suffix="kg"
        placeholder="0"
        showHint={false}
        value={weight}
        onValueChange={setWeight}
      />
      <InputText
        label="Alamat Toko (Addon)"
        affixVariant="addon"
        prefix="https://"
        suffix=".komerce.id"
        placeholder="namatoko"
        showHint={false}
        value={subdomain}
        onValueChange={setSubdomain}
      />
    </div>
  );
}

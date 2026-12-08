import React from 'react';
import { FAB } from '@km-design-system/react';

export default function ReactFabVariantsScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <FAB placement="inline" variant="primary" size="small" ariaLabel="Primary kecil" />
      <FAB placement="inline" variant="secondary" size="regular" ariaLabel="Secondary reguler" />
      <FAB placement="inline" variant="outline" size="large" ariaLabel="Outline besar" />
      <FAB placement="inline" variant="primary" size="extended">
        Tambah Pesanan
      </FAB>
    </div>
  );
}

import React from 'react';
import { Stat } from '@komerce-design/react';

export default function ReactStatBasicScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-start kd:gap-8">
      <Stat label="Pesanan Hari Ini" value="1.248" size="sm" />
      <Stat label="Total Omzet" value="Rp 48,5 jt" size="md" />
      <Stat label="Tingkat Sukses" value="98,4%" size="lg" reversed />
      <Stat label="Retur" value="12" size="md" muted />
    </div>
  );
}

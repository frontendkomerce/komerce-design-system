import React, { useState } from 'react';
import { MenuItem } from '@komerce-design/react';

export default function ReactMenuItemBasicScenario() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
      <MenuItem label="Pesanan Masuk" active showBadge badgeLabel="12" />
      <MenuItem
        label="Pengaturan Kurir"
        hasSubmenu
        expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <span>JNE &amp; SiCepat</span>
      </MenuItem>
      <MenuItem label="Laporan Terkunci" disabled />
    </div>
  );
}

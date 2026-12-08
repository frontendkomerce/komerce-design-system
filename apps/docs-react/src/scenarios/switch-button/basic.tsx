import React, { useState } from 'react';
import { SwitchButton } from '@km-design-system/react';

export default function ReactSwitchButtonBasicScenario() {
  const [enabled, setEnabled] = useState(false);

  return (
    <div className="kd:flex kd:items-center kd:gap-4">
      <SwitchButton checked={enabled} onCheckedChange={setEnabled}>
        Aktifkan notifikasi pesanan
      </SwitchButton>
      <span data-testid="switch-status" className="kd:text-sm kd:text-foreground-muted">
        {enabled ? 'Aktif' : 'Nonaktif'}
      </span>
    </div>
  );
}

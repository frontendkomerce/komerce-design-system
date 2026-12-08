import React, { useState } from 'react';
import { FAB } from '@km-design-system/react';

export default function ReactFabBasicScenario() {
  const [count, setCount] = useState(0);

  return (
    <div className="kd:flex kd:items-center kd:gap-4">
      <FAB
        placement="inline"
        ariaLabel="Tambah produk baru"
        onClick={() => setCount((c) => c + 1)}
      />
      <span data-testid="fab-click-count" className="kd:text-sm kd:text-foreground-muted">
        Klik: {count}
      </span>
    </div>
  );
}

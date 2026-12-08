import React, { useState } from 'react';
import { Button } from '@km-design-system/react';

export default function ReactButtonBasicScenario() {
  const [count, setCount] = useState(0);

  return (
    <div data-testid="scenario-button-basic" className="kd:flex kd:items-center kd:gap-4">
      <Button variant="primary" onClick={() => setCount((c) => c + 1)}>
        Simpan Perubahan
      </Button>
      <span data-testid="button-click-count" className="kd:text-sm kd:text-foreground-muted">
        Klik: {count}
      </span>
    </div>
  );
}

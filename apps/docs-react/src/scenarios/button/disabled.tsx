import React, { useState } from 'react';
import { Button } from '@km-design-system/react';

export default function ReactButtonDisabledScenario() {
  const [count, setCount] = useState(0);

  return (
    <div data-testid="scenario-button-disabled" className="kd:flex kd:items-center kd:gap-4">
      <Button variant="primary" disabled={true} onClick={() => setCount((c) => c + 1)}>
        Tidak Aktif
      </Button>
      <span data-testid="disabled-click-count" className="kd:text-sm kd:text-foreground-muted">
        Klik: {count}
      </span>
    </div>
  );
}

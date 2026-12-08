import React, { useState } from 'react';
import { Toggle } from '@km-design-system/react';

export default function ReactToggleBasicScenario() {
  const [pressed, setPressed] = useState(false);

  return (
    <div className="kd:flex kd:items-center kd:gap-4">
      <Toggle pressed={pressed} onPressedChange={setPressed}>
        Mode Ringkas
      </Toggle>
      <span data-testid="toggle-status" className="kd:text-sm kd:text-foreground-muted">
        Status: {pressed ? 'Aktif' : 'Nonaktif'}
      </span>
    </div>
  );
}

import React, { useState } from 'react';
import { Toggle, ToggleGroup } from '@km-design-system/react';

const OPTIONS = ['Harian', 'Mingguan', 'Bulanan'] as const;

export default function ReactToggleGroupBasicScenario() {
  const [period, setPeriod] = useState<string>('Harian');

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <ToggleGroup ariaLabel="Rentang laporan">
        {OPTIONS.map((opt) => (
          <Toggle key={opt} pressed={period === opt} onPressedChange={() => setPeriod(opt)}>
            {opt}
          </Toggle>
        ))}
      </ToggleGroup>
      <span data-testid="toggle-group-value" className="kd:text-sm kd:text-foreground-muted">
        Periode: {period}
      </span>
    </div>
  );
}

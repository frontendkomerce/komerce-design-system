import React, { useState } from 'react';
import { Stepper, StepperItem } from '@km-design-system/react';

const STEPS = ['Data Pengirim', 'Alamat Tujuan', 'Konfirmasi'] as const;

export default function ReactStepperBasicScenario() {
  const [active, setActive] = useState(1);

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <Stepper orientation="horizontal" ariaLabel="Langkah kirim paket">
        {STEPS.map((label, idx) => (
          <StepperItem
            key={label}
            index={idx + 1}
            status={idx < active ? 'completed' : idx === active ? 'active' : 'upcoming'}
            isLast={idx === STEPS.length - 1}
            onClick={() => setActive(idx)}
          >
            {label}
          </StepperItem>
        ))}
      </Stepper>
      <span data-testid="stepper-active" className="kd:text-sm kd:text-foreground-muted">
        Langkah aktif: {STEPS[active]}
      </span>
    </div>
  );
}

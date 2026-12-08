import React from 'react';
import { FAB } from '@km-design-system/react';

export default function ReactFabDisabledScenario() {
  return (
    <div className="kd:flex kd:items-center kd:gap-4">
      <FAB placement="inline" disabled ariaLabel="FAB nonaktif" />
      <FAB placement="inline" size="extended" disabled>
        Nonaktif
      </FAB>
    </div>
  );
}

import React, { useState } from 'react';
import { Checkbox } from '@km-design-system/react';

export default function ReactCheckboxBasicScenario() {
  const [checked, setChecked] = useState(false);

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <Checkbox checked={checked} onCheckedChange={setChecked}>
        Setuju syarat &amp; ketentuan
      </Checkbox>
      <span data-testid="checkbox-status" className="kd:text-sm kd:text-foreground-muted">
        Status: {checked ? 'Tercentang' : 'Belum dicentang'}
      </span>
    </div>
  );
}

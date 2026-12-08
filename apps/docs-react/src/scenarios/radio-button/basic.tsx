import React, { useState } from 'react';
import { RadioButton } from '@km-design-system/react';

export default function ReactRadioButtonBasicScenario() {
  const [courier, setCourier] = useState('jne');

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <div className="kd:flex kd:flex-col kd:gap-2">
        <RadioButton name="courier-react" value="jne" checked={courier === 'jne'} onChange={setCourier}>
          JNE Reguler
        </RadioButton>
        <RadioButton name="courier-react" value="sicepat" checked={courier === 'sicepat'} onChange={setCourier}>
          SiCepat Express
        </RadioButton>
        <RadioButton name="courier-react" value="jnt" checked={courier === 'jnt'} onChange={setCourier}>
          J&amp;T Express
        </RadioButton>
      </div>
      <span data-testid="radio-selected" className="kd:text-sm kd:text-foreground-muted">
        Terpilih: {courier}
      </span>
    </div>
  );
}

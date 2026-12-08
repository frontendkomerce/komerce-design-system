import React from 'react';
import { RadioButton } from '@km-design-system/react';

export default function ReactRadioButtonStatesScenario() {
  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
        <RadioButton name="size-react" value="sm" size="small" checked>Small</RadioButton>
        <RadioButton name="size-react" value="md" size="medium">Medium</RadioButton>
        <RadioButton name="size-react" value="lg" size="large">Large</RadioButton>
      </div>
      <RadioButton name="disabled-react" value="off" disabled>
        Kurir tidak tersedia
      </RadioButton>
      <RadioButton name="error-react" value="err" error errorMessage="Pilih salah satu metode pengiriman.">
        Wajib dipilih
      </RadioButton>
    </div>
  );
}

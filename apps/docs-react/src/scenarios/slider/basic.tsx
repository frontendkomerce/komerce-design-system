import React, { useState } from 'react';
import { Slider } from '@km-design-system/react';

export default function ReactSliderBasicScenario() {
  const [value, setValue] = useState(50);

  return (
    <div className="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <Slider
        label="Batas Berat Maksimal (kg)"
        min={0}
        max={100}
        step={5}
        value={value}
        showLabel
        showValue
        onValueChange={setValue}
      />
      <span data-testid="slider-value" className="kd:text-sm kd:text-foreground-muted">
        Nilai: {value} kg
      </span>
    </div>
  );
}

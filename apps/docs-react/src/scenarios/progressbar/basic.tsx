import React, { useState } from 'react';
import { Button, Progressbar } from '@km-design-system/react';

export default function ReactProgressbarBasicScenario() {
  const [value, setValue] = useState(40);

  return (
    <div className="kd:flex kd:max-w-md kd:flex-col kd:gap-4">
      <Progressbar value={value} label="Proses unggah produk" showLabel showPercentage />
      <div className="kd:flex kd:items-center kd:gap-2">
        <Button variant="outline" size="small" onClick={() => setValue((v) => Math.max(0, v - 20))}>
          -20%
        </Button>
        <Button variant="primary" size="small" onClick={() => setValue((v) => Math.min(100, v + 20))}>
          +20%
        </Button>
      </div>
    </div>
  );
}

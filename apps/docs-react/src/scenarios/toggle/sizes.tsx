import React from 'react';
import { Toggle } from '@komerce-design/react';

export default function ReactToggleSizesScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <Toggle size="small">Small</Toggle>
      <Toggle size="medium" pressed>Medium</Toggle>
      <Toggle size="large">Large</Toggle>
      <Toggle disabled>Nonaktif</Toggle>
    </div>
  );
}

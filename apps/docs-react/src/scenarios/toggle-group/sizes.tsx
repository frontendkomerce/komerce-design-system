import React from 'react';
import { Toggle, ToggleGroup } from '@km-design-system/react';

export default function ReactToggleGroupSizesScenario() {
  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <ToggleGroup size="small" ariaLabel="Ukuran small">
        <Toggle size="small" pressed>Kiri</Toggle>
        <Toggle size="small">Tengah</Toggle>
        <Toggle size="small">Kanan</Toggle>
      </ToggleGroup>
      <ToggleGroup size="medium" ariaLabel="Ukuran medium">
        <Toggle size="medium" pressed>Kiri</Toggle>
        <Toggle size="medium">Tengah</Toggle>
        <Toggle size="medium">Kanan</Toggle>
      </ToggleGroup>
      <ToggleGroup size="large" ariaLabel="Ukuran large">
        <Toggle size="large" pressed>Kiri</Toggle>
        <Toggle size="large">Tengah</Toggle>
        <Toggle size="large">Kanan</Toggle>
      </ToggleGroup>
    </div>
  );
}

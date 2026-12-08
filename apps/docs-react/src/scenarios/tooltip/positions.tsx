import React from 'react';
import { Button, Tooltip } from '@km-design-system/react';

export default function ReactTooltipPositionsScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-4 kd:py-4">
      <Tooltip text="Posisi atas" position="top">
        <Button variant="outline" size="small">Atas</Button>
      </Tooltip>
      <Tooltip text="Posisi bawah" position="bottom">
        <Button variant="outline" size="small">Bawah</Button>
      </Tooltip>
      <Tooltip text="Posisi kiri" position="left">
        <Button variant="outline" size="small">Kiri</Button>
      </Tooltip>
      <Tooltip text="Posisi kanan" position="right">
        <Button variant="outline" size="small">Kanan</Button>
      </Tooltip>
    </div>
  );
}

import React from 'react';
import { Button, Tooltip } from '@km-design-system/react';

export default function ReactTooltipClickScenario() {
  return (
    <div className="kd:flex kd:items-center kd:gap-4 kd:py-4">
      <Tooltip text="Klik di luar area atau tekan Escape untuk menutup" trigger="click" position="top">
        <Button variant="outline">Buka Tooltip (Klik)</Button>
      </Tooltip>
    </div>
  );
}

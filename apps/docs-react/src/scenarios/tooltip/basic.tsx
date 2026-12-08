import React from 'react';
import { Button, Tooltip } from '@km-design-system/react';

export default function ReactTooltipBasicScenario() {
  return (
    <div className="kd:flex kd:items-center kd:gap-4 kd:py-4">
      <Tooltip text="Salin nomor resi ke clipboard" position="top">
        <Button variant="outline">Arahkan kursor atau fokus</Button>
      </Tooltip>
    </div>
  );
}

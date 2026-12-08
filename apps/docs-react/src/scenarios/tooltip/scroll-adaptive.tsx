import React from 'react';
import { Button, Tooltip } from '@km-design-system/react';

export default function ReactTooltipScrollAdaptiveScenario() {
  return (
    <div className="kd:h-52 kd:overflow-y-auto kd:rounded-kd-lg kd:border kd:border-border-default kd:p-4">
      <div className="kd:flex kd:h-96 kd:flex-col kd:justify-between kd:py-16">
        <div className="kd:flex kd:justify-between">
          <Tooltip text="Otomatis pindah sisi saat ruang di atas sempit" position="top" trigger="click">
            <Button variant="outline">Klik lalu scroll (Atas)</Button>
          </Tooltip>
          <Tooltip text="Adaptif mengikuti ruang kosong di tepi kanan" position="right" focusable>
            <span className="kd:inline-flex kd:h-8 kd:w-8 kd:items-center kd:justify-center kd:rounded-full kd:border kd:border-border-default kd:text-xs">
              i
            </span>
          </Tooltip>
        </div>
        <div className="kd:flex kd:justify-center">
          <Tooltip text="Tetap menempel mengikuti trigger saat di-scroll" position="bottom">
            <Button variant="outline">Hover / Fokus (Bawah)</Button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Divider } from '@km-design-system/react';

export default function ReactDividerBasicScenario() {
  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-col kd:gap-2">
        <span className="kd:text-sm kd:text-foreground-default">Bagian Atas</span>
        <Divider orientation="horizontal" />
        <span className="kd:text-sm kd:text-foreground-default">Bagian Bawah</span>
      </div>
      <div className="kd:flex kd:h-6 kd:items-center kd:gap-3">
        <span className="kd:text-sm">JNE</span>
        <Divider orientation="vertical" />
        <span className="kd:text-sm">SiCepat</span>
        <Divider orientation="vertical" />
        <span className="kd:text-sm">J&amp;T</span>
      </div>
    </div>
  );
}

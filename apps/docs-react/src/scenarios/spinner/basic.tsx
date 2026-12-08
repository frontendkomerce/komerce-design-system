import React from 'react';
import { Spinner } from '@km-design-system/react';

export default function ReactSpinnerBasicScenario() {
  return (
    <div className="kd:flex kd:items-center kd:gap-6">
      <Spinner ariaLabel="Memuat data">Memuat data pesanan...</Spinner>
    </div>
  );
}

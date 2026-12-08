import React from 'react';
import { Button } from '@km-design-system/react';

export default function ReactButtonVariantsScenario() {
  return (
    <div data-testid="scenario-button-variants" className="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
      <Button variant="primary">Utama</Button>
      <Button variant="secondary">Sekunder</Button>
      <Button variant="outline">Garis Tepi</Button>
      <Button variant="ghost">Transparan</Button>
      <Button variant="destructive">Hapus</Button>
      <Button variant="link">Tautan</Button>
    </div>
  );
}

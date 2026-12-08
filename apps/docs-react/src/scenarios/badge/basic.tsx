import React from 'react';
import { Badge } from '@km-design-system/react';

export default function ReactBadgeBasicScenario() {
  return (
    <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <Badge variant="primary">Primary</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="success">Selesai</Badge>
      <Badge variant="warning">Menunggu</Badge>
      <Badge variant="destructive">Dibatalkan</Badge>
      <Badge variant="info">Diproses</Badge>
      <Badge variant="outline">Draft</Badge>
    </div>
  );
}

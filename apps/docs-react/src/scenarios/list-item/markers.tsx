import React, { useState } from 'react';
import { List, ListItem, Button, type ListMarkerType } from '@komerce-design/react';

const MODES: Array<{ id: ListMarkerType; label: string; ordered: boolean }> = [
  { id: 'decimal', label: '1, 2, 3 (Decimal)', ordered: true },
  { id: 'disc', label: 'Disc (•)', ordered: false },
  { id: 'lower-alpha', label: 'a, b, c (Alpha)', ordered: true },
  { id: 'lower-roman', label: 'i, ii, iii (Roman)', ordered: true },
  { id: 'circle', label: 'Circle (◦)', ordered: false },
  { id: 'square', label: 'Square (▪)', ordered: false },
  { id: 'dash', label: 'Dash (–)', ordered: false },
  { id: 'check', label: 'Check (✓)', ordered: false },
];

export default function ReactListItemMarkersScenario() {
  const [mode, setMode] = useState<ListMarkerType>('decimal');
  const current = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div data-testid="scenario-list-item-markers" className="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
        {MODES.map((m) => (
          <Button
            key={m.id}
            size="mini"
            variant={mode === m.id ? 'primary' : 'outline'}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </Button>
        ))}
      </div>
      <List ordered={current.ordered} gap="sm">
        <ListItem
          size="md"
          markerType={mode}
          index={1}
          dotTone={mode === 'check' ? 'success' : 'series-1'}
          value="Step 1"
        >
          Verifikasi alamat penjemputan paket
        </ListItem>
        <ListItem
          size="md"
          markerType={mode}
          index={2}
          dotTone={mode === 'check' ? 'success' : 'series-1'}
          value="Step 2"
        >
          Pilih layanan ekspedisi &amp; cetak resi
        </ListItem>
        <ListItem
          size="md"
          markerType={mode}
          index={3}
          dotTone={mode === 'check' ? 'success' : 'series-1'}
          value="Step 3"
        >
          Serahkan paket ke kurir pickup
        </ListItem>
      </List>
    </div>
  );
}

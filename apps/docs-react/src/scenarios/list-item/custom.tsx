import React, { useState } from 'react';
import { List, ListItem, Badge } from '@komerce-design/react';

export default function ReactListItemCustomScenario() {
  const [selected, setSelected] = useState(0);

  return (
    <div data-testid="scenario-list-item-custom" className="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
      <List gap="sm" divided={true}>
        <ListItem
          size="md"
          marker="🚀"
          description="Pengiriman instan dalam kota maksimal 3 jam sampai"
          value="Rp 18.000"
          trailing={<Badge variant="success">Tercepat</Badge>}
          selected={selected === 0}
          onClick={() => setSelected(0)}
        >
          Instant Courier
        </ListItem>
        <ListItem
          size="md"
          marker="📦"
          description="Estimasi tiba 1–2 hari kerja ke seluruh kota utama"
          value="Rp 11.000"
          trailing={<Badge variant="primary">Populer</Badge>}
          selected={selected === 1}
          onClick={() => setSelected(1)}
        >
          Reguler Express
        </ListItem>
        <ListItem
          size="md"
          marker="🚛"
          description="Khusus paket berat di atas 10 kg dengan tarif hemat"
          value="Rp 35.000"
          trailing={<Badge variant="outline">Kargo</Badge>}
          selected={selected === 2}
          onClick={() => setSelected(2)}
        >
          Trucking Cargo
        </ListItem>
      </List>
    </div>
  );
}

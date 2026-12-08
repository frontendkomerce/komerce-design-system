import React from 'react';
import { Button, Card, CardFooter, CardHeader } from '@km-design-system/react';

export default function ReactCardBasicScenario() {
  return (
    <Card className="kd:max-w-sm">
      <CardHeader title="Ringkasan Gudang" subtitle="Status pengiriman hari ini" />
      <div className="kd:px-6 kd:py-3 kd:text-sm kd:text-foreground-muted">
        128 paket siap dijemput oleh kurir reguler sebelum pukul 17.00 WIB.
      </div>
      <CardFooter>
        <Button variant="primary" size="small">Lihat Detail</Button>
      </CardFooter>
    </Card>
  );
}

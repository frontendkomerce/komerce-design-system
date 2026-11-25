import React, { useState } from 'react';
import { AlertDialog, Button } from '@komerce-design/react';

export default function ReactAlertDialogBasicScenario() {
  const [open, setOpen] = useState(false);

  return (
    <div data-testid="scenario-alert-dialog-basic" className="kd:flex kd:items-center kd:gap-4">
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Hapus Produk
      </Button>
      <AlertDialog
        id="demo-alert-dialog"
        open={open}
        heading="Hapus Produk?"
        description="Tindakan ini tidak dapat dibatalkan."
        cancelLabel="Batal"
        confirmLabel="Ya, Hapus"
        destructive={true}
        onCancel={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      />
    </div>
  );
}

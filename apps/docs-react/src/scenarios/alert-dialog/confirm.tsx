import React, { useState } from 'react';
import { Dialog, Button } from '@komerce-design/react';

export default function ReactAlertDialogConfirmScenario() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('Belum ada aksi');

  return (
    <div className="kd:flex kd:items-center kd:gap-4">
      <Button variant="primary" onClick={() => setOpen(true)}>
        Terbitkan Produk
      </Button>
      <span data-testid="alert-dialog-result" className="kd:text-sm kd:text-foreground-muted">
        {result}
      </span>
      <Dialog
        id="confirm-publish-dialog"
        role="alertdialog"
        open={open}
        showFooter={true}
        closeOnBackdropClick={false}
        heading="Terbitkan produk ke katalog?"
        description="Produk akan langsung terlihat oleh seluruh pembeli."
        cancelLabel="Batal"
        confirmLabel="Ya, Terbitkan"
        destructive={false}
        onCancel={() => {
          setResult('Dibatalkan');
          setOpen(false);
        }}
        onConfirm={() => {
          setResult('Diterbitkan');
          setOpen(false);
        }}
      />
    </div>
  );
}

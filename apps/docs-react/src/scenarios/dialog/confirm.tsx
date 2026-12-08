import React, { useState } from 'react';
import { Dialog, Button } from '@km-design-system/react';

export default function ReactDialogConfirmScenario() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('Belum ada aksi');

  return (
    <div data-testid="scenario-dialog-confirm" className="kd:flex kd:items-center kd:gap-4">
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Hapus Produk
      </Button>
      <span data-testid="dialog-confirm-result" className="kd:text-sm kd:text-foreground-muted">
        {result}
      </span>
      <Dialog
        id="confirm-delete-dialog"
        role="alertdialog"
        open={open}
        showFooter={true}
        closeOnBackdropClick={false}
        heading="Hapus produk dari katalog?"
        description="Tindakan ini tidak dapat dibatalkan dan data produk akan dihapus permanen."
        cancelLabel="Batal"
        confirmLabel="Ya, Hapus"
        destructive={true}
        onOpenChange={setOpen}
        onCancel={() => {
          setResult('Dibatalkan');
          setOpen(false);
        }}
        onConfirm={() => {
          setResult('Dihapus');
          setOpen(false);
        }}
      />
    </div>
  );
}

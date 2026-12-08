import React, { useState } from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
  InputText,
} from '@km-design-system/react';

export default function ReactDialogBasicScenario() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Budi Santoso');
  const [savedName, setSavedName] = useState('Budi Santoso');

  return (
    <div data-testid="scenario-dialog-basic" className="kd:flex kd:items-center kd:gap-4">
      <Button variant="primary" onClick={() => setOpen(true)}>
        Edit Profil
      </Button>
      <span data-testid="dialog-basic-result" className="kd:text-sm kd:text-foreground-muted">
        Profil: {savedName}
      </span>
      <Dialog id="demo-dialog-basic" open={open} onOpenChange={setOpen}>
        <DialogHeader>
          <DialogTitle>Edit Profil Mitra</DialogTitle>
          <DialogDescription>
            Perbarui informasi profil toko Anda. Klik simpan setelah selesai.
          </DialogDescription>
        </DialogHeader>
        <div className="kd:flex kd:flex-col kd:gap-3 kd:py-1">
          <InputText
            label="Nama Lengkap"
            showLabel={true}
            value={name}
            onValueChange={setName}
          />
        </div>
        <DialogFooter>
          <DialogClose>Batal</DialogClose>
          <Button
            variant="primary"
            onClick={() => {
              setSavedName(name);
              setOpen(false);
            }}
          >
            Simpan Perubahan
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

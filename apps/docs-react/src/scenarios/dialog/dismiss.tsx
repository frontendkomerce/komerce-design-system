import React, { useState } from 'react';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
  SwitchButton,
} from '@km-design-system/react';

export default function ReactDialogDismissScenario() {
  const [open, setOpen] = useState(false);
  const [closeOnBackdropClick, setCloseOnBackdropClick] = useState(false);
  const [closeOnEscape, setCloseOnEscape] = useState(true);
  const [preventClose, setPreventClose] = useState(false);

  return (
    <div data-testid="scenario-dialog-dismiss" className="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Uji Kontrol Dismiss
      </Button>
      <SwitchButton size="small" checked={closeOnBackdropClick} onCheckedChange={setCloseOnBackdropClick}>
        Close on Backdrop
      </SwitchButton>
      <SwitchButton size="small" checked={closeOnEscape} onCheckedChange={setCloseOnEscape}>
        Close on Escape
      </SwitchButton>
      <SwitchButton size="small" checked={preventClose} onCheckedChange={setPreventClose}>
        Prevent Close
      </SwitchButton>
      <Dialog
        id="demo-dialog-dismiss"
        open={open}
        closeOnBackdropClick={closeOnBackdropClick}
        closeOnEscape={closeOnEscape}
        preventClose={preventClose}
        onOpenChange={setOpen}
      >
        <DialogHeader>
          <DialogTitle>Pengaturan Penutupan Modal</DialogTitle>
          <DialogDescription>
            Ubah switch di dalam atau di luar dialog untuk menguji closeOnBackdropClick, closeOnEscape, dan preventClose.
          </DialogDescription>
        </DialogHeader>
        <div className="kd:flex kd:flex-col kd:gap-2.5 kd:py-1">
          <SwitchButton size="small" checked={closeOnBackdropClick} onCheckedChange={setCloseOnBackdropClick}>
            Izinkan tutup saat klik backdrop
          </SwitchButton>
          <SwitchButton size="small" checked={closeOnEscape} onCheckedChange={setCloseOnEscape}>
            Izinkan tutup dengan tombol Escape
          </SwitchButton>
          <SwitchButton size="small" checked={preventClose} onCheckedChange={setPreventClose}>
            Kunci dialog (preventClose)
          </SwitchButton>
        </div>
        <DialogFooter>
          <DialogClose disabled={preventClose}>Tutup</DialogClose>
          <Button variant="primary" onClick={() => setOpen(false)}>
            Selesai Paksa
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

<script lang="ts">
  import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
    Button,
    SwitchButton,
  } from '@km-design-system/svelte';

  let open = $state(false);
  let closeOnBackdropClick = $state(false);
  let closeOnEscape = $state(true);
  let preventClose = $state(false);
</script>

<div data-testid="scenario-dialog-dismiss" class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
  <Button variant="secondary" onClick={() => (open = true)}>
    Uji Kontrol Dismiss
  </Button>
  <SwitchButton size="small" checked={closeOnBackdropClick} onCheckedChange={(v) => (closeOnBackdropClick = v)}>
    Close on Backdrop
  </SwitchButton>
  <SwitchButton size="small" checked={closeOnEscape} onCheckedChange={(v) => (closeOnEscape = v)}>
    Close on Escape
  </SwitchButton>
  <SwitchButton size="small" checked={preventClose} onCheckedChange={(v) => (preventClose = v)}>
    Prevent Close
  </SwitchButton>
  <Dialog
    id="demo-dialog-dismiss"
    {open}
    {closeOnBackdropClick}
    {closeOnEscape}
    {preventClose}
    onOpenChange={(next) => (open = next)}
  >
    <DialogHeader>
      <DialogTitle>Pengaturan Penutupan Modal</DialogTitle>
      <DialogDescription>
        Ubah switch di dalam atau di luar dialog untuk menguji closeOnBackdropClick, closeOnEscape, dan preventClose.
      </DialogDescription>
    </DialogHeader>
    <div class="kd:flex kd:flex-col kd:gap-2.5 kd:py-1">
      <SwitchButton size="small" checked={closeOnBackdropClick} onCheckedChange={(v) => (closeOnBackdropClick = v)}>
        Izinkan tutup saat klik backdrop
      </SwitchButton>
      <SwitchButton size="small" checked={closeOnEscape} onCheckedChange={(v) => (closeOnEscape = v)}>
        Izinkan tutup dengan tombol Escape
      </SwitchButton>
      <SwitchButton size="small" checked={preventClose} onCheckedChange={(v) => (preventClose = v)}>
        Kunci dialog (preventClose)
      </SwitchButton>
    </div>
    <DialogFooter>
      <DialogClose disabled={preventClose}>Tutup</DialogClose>
      <Button variant="primary" onClick={() => (open = false)}>
        Selesai Paksa
      </Button>
    </DialogFooter>
  </Dialog>
</div>

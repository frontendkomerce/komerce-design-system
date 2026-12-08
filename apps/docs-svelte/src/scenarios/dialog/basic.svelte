<script lang="ts">
  import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
    Button,
    InputText,
  } from '@km-design-system/svelte';

  let open = $state(false);
  let name = $state('Budi Santoso');
  let savedName = $state('Budi Santoso');
</script>

<div data-testid="scenario-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
  <Button variant="primary" onClick={() => (open = true)}>
    Edit Profil
  </Button>
  <span data-testid="dialog-basic-result" class="kd:text-sm kd:text-foreground-muted">
    Profil: {savedName}
  </span>
  <Dialog id="demo-dialog-basic" {open} onOpenChange={(next) => (open = next)}>
    <DialogHeader>
      <DialogTitle>Edit Profil Mitra</DialogTitle>
      <DialogDescription>
        Perbarui informasi profil toko Anda. Klik simpan setelah selesai.
      </DialogDescription>
    </DialogHeader>
    <div class="kd:flex kd:flex-col kd:gap-3 kd:py-1">
      <InputText
        label="Nama Lengkap"
        showLabel={true}
        value={name}
        onValueChange={(v) => (name = v)}
      />
    </div>
    <DialogFooter>
      <DialogClose>Batal</DialogClose>
      <Button
        variant="primary"
        onClick={() => {
          savedName = name;
          open = false;
        }}
      >
        Simpan Perubahan
      </Button>
    </DialogFooter>
  </Dialog>
</div>

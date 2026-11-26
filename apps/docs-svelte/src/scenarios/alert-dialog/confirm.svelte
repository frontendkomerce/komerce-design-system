<script lang="ts">
  import { Dialog, Button } from '@komerce-design/svelte';

  let open = $state(false);
  let result = $state('Belum ada aksi');
</script>

<div class="kd:flex kd:items-center kd:gap-4">
  <Button variant="primary" onClick={() => (open = true)}>Terbitkan Produk</Button>
  <span data-testid="alert-dialog-result" class="kd:text-sm kd:text-foreground-muted">
    {result}
  </span>
  <Dialog
    id="confirm-publish-dialog"
    role="alertdialog"
    {open}
    showFooter={true}
    closeOnBackdropClick={false}
    heading="Terbitkan produk ke katalog?"
    description="Produk akan langsung terlihat oleh seluruh pembeli."
    cancelLabel="Batal"
    confirmLabel="Ya, Terbitkan"
    destructive={false}
    onCancel={() => {
      result = 'Dibatalkan';
      open = false;
    }}
    onConfirm={() => {
      result = 'Diterbitkan';
      open = false;
    }}
  />
</div>

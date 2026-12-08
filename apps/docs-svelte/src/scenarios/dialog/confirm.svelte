<script lang="ts">
  import { Dialog, Button } from '@km-design-system/svelte';

  let open = $state(false);
  let result = $state('Belum ada aksi');
</script>

<div data-testid="scenario-dialog-confirm" class="kd:flex kd:items-center kd:gap-4">
  <Button variant="destructive" onClick={() => (open = true)}>Hapus Produk</Button>
  <span data-testid="dialog-confirm-result" class="kd:text-sm kd:text-foreground-muted">
    {result}
  </span>
  <Dialog
    id="confirm-delete-dialog"
    role="alertdialog"
    {open}
    showFooter={true}
    closeOnBackdropClick={false}
    heading="Hapus produk dari katalog?"
    description="Tindakan ini tidak dapat dibatalkan dan data produk akan dihapus permanen."
    cancelLabel="Batal"
    confirmLabel="Ya, Hapus"
    destructive={true}
    onOpenChange={(next) => (open = next)}
    onCancel={() => {
      result = 'Dibatalkan';
      open = false;
    }}
    onConfirm={() => {
      result = 'Dihapus';
      open = false;
    }}
  />
</div>

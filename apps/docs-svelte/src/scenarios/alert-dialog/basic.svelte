<script lang="ts">
  import { AlertDialog, Button } from '@komerce-design/svelte';

  let open = $state(false);
</script>

<div data-testid="scenario-alert-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
  <Button variant="destructive" onClick={() => (open = true)}>
    Hapus Produk
  </Button>
  <AlertDialog
    id="demo-alert-dialog"
    {open}
    heading="Hapus Produk?"
    description="Tindakan ini tidak dapat dibatalkan."
    cancelLabel="Batal"
    confirmLabel="Ya, Hapus"
    destructive={true}
    onCancel={() => (open = false)}
    onConfirm={() => (open = false)}
    onOpenChange={(next) => (open = next)}
  />
</div>

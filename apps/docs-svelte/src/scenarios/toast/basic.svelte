<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { Button, Toast, ToastViewport, createOverlayController } from '@komerce-design/svelte';

  const overlay = createOverlayController({
    defaultPlacement: 'top-right',
    defaultDuration: 0,
    defaultShowClose: true,
  });

  let toast = $state(overlay.getToastSnapshot());
  let unsub: (() => void) | null = null;

  onMount(() => {
    unsub = overlay.subscribeToast((next) => {
      toast = { ...next };
    });
  });

  onDestroy(() => {
    unsub?.();
  });

  function showToast() {
    overlay.success('Perubahan Disimpan', {
      description: 'Data produk berhasil diperbarui.',
      duration: 0,
      showClose: true,
    });
  }
</script>

<div data-testid="scenario-toast-basic" class="kd:flex kd:items-center kd:gap-4">
  <Button variant="primary" onClick={showToast}>
    Tampilkan Toast
  </Button>
  <ToastViewport placement="top-right">
    <Toast
      id={toast.id}
      open={toast.open}
      type={toast.type}
      placement="inline"
      title={toast.title}
      description={toast.description}
      showDescription={toast.showDescription}
      showClose={toast.showClose}
      onClose={() => overlay.dismissToast(toast.id)}
    />
  </ToastViewport>
</div>

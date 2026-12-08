<script lang="ts">
  import { Button, Toaster, toast } from '@km-design-system/svelte';

  const TYPES = ['success', 'info', 'warning', 'error'] as const;
  let seq = 0;

  function showToast() {
    seq += 1;
    const type = TYPES[(seq - 1) % TYPES.length];
    toast[type](`Perubahan Disimpan #${seq}`, {
      description: 'Geser kiri/kanan untuk dismiss, atau hover / Alt+T untuk expand daftar.',
      duration: 5000,
      showClose: true,
    });
  }
</script>

<div data-testid="scenario-toast-basic" class="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
  <Button variant="primary" onClick={showToast}>
    Tampilkan Toast
  </Button>
  <Button variant="secondary" onClick={() => toast.dismissAll()}>
    Tutup Semua
  </Button>
  <Toaster placement="top-right" closeButton={true} />
</div>

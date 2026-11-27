<script>
import { Button, Toaster, toast } from '@komerce-design/vue2';

const TYPES = ['success', 'info', 'warning', 'error'];

export default {
  name: 'Vue2ToastBasicScenario',
  components: { Button, Toaster },
  data() {
    return { seq: 0 };
  },
  methods: {
    showToast() {
      this.seq += 1;
      const type = TYPES[(this.seq - 1) % TYPES.length];
      toast[type](`Perubahan Disimpan #${this.seq}`, {
        description: 'Geser kiri/kanan untuk dismiss, atau hover / Alt+T untuk expand daftar.',
        duration: 5000,
        showClose: true,
      });
    },
    dismissAll() {
      toast.dismissAll();
    },
  },
};
</script>

<template>
  <div data-testid="scenario-toast-basic" class="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
    <Button variant="primary" :on-click="showToast">
      Tampilkan Toast
    </Button>
    <Button variant="secondary" :on-click="dismissAll">
      Tutup Semua
    </Button>
    <Toaster placement="top-right" :close-button="true" />
  </div>
</template>

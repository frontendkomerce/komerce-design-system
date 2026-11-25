<script>
import { Button, Toast, ToastViewport, createOverlayController } from '@komerce-design/vue2';

const overlay = createOverlayController({
  defaultPlacement: 'top-right',
  defaultDuration: 0,
  defaultShowClose: true,
});

export default {
  name: 'Vue2ToastBasicScenario',
  components: { Button, Toast, ToastViewport },
  data() {
    return {
      toast: overlay.getToastSnapshot(),
      unsub: null,
    };
  },
  mounted() {
    this.unsub = overlay.subscribeToast((next) => {
      this.toast = { ...next };
    });
  },
  beforeDestroy() {
    if (this.unsub) this.unsub();
  },
  methods: {
    showToast() {
      overlay.success('Perubahan Disimpan', {
        description: 'Data produk berhasil diperbarui.',
        duration: 0,
        showClose: true,
      });
    },
    closeToast() {
      overlay.dismissToast(this.toast.id);
    },
  },
};
</script>

<template>
  <div data-testid="scenario-toast-basic" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" :on-click="showToast">
      Tampilkan Toast
    </Button>
    <ToastViewport placement="top-right">
      <Toast
        :id="toast.id"
        :open="toast.open"
        :type="toast.type"
        placement="inline"
        :title="toast.title"
        :description="toast.description"
        :show-description="toast.showDescription"
        :show-close="toast.showClose"
        :on-close="closeToast"
        @close="closeToast"
      />
    </ToastViewport>
  </div>
</template>

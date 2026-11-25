<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { Button, Toast, ToastViewport, createOverlayController } from '@komerce-design/vue3';

const overlay = createOverlayController({
  defaultPlacement: 'top-right',
  defaultDuration: 0,
  defaultShowClose: true,
});

const toast = ref(overlay.getToastSnapshot());
let unsub = null;

onMounted(() => {
  unsub = overlay.subscribeToast((next) => {
    toast.value = { ...next };
  });
});

onBeforeUnmount(() => {
  if (unsub) unsub();
});

function showToast() {
  overlay.success('Perubahan Disimpan', {
    description: 'Data produk berhasil diperbarui.',
    duration: 0,
    showClose: true,
  });
}

function closeToast() {
  overlay.dismissToast(toast.value.id);
}
</script>

<template>
  <div data-testid="scenario-toast-basic" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" @click="showToast">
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
        @close="closeToast"
      />
    </ToastViewport>
  </div>
</template>

<script setup>
import { Button, Toaster, toast } from '@km-design-system/vue3';

const TYPES = ['success', 'info', 'warning', 'error'];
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

function dismissAll() {
  toast.dismissAll();
}
</script>

<template>
  <div data-testid="scenario-toast-basic" class="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
    <Button variant="primary" @click="showToast">
      Tampilkan Toast
    </Button>
    <Button variant="secondary" @click="dismissAll">
      Tutup Semua
    </Button>
    <Toaster placement="top-right" :close-button="true" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Dialog, Button } from '@komerce-design/vue3';

const open = ref(false);

function openDialog() {
  open.value = true;
}

function closeDialog() {
  open.value = false;
}
</script>

<template>
  <div data-testid="scenario-alert-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="destructive" @click="openDialog">
      Hapus Produk
    </Button>
    <Dialog
      id="demo-alert-dialog"
      role="alertdialog"
      :open="open"
      :show-footer="true"
      :close-on-backdrop-click="false"
      heading="Hapus Produk?"
      description="Tindakan ini tidak dapat dibatalkan."
      cancel-label="Batal"
      confirm-label="Ya, Hapus"
      :destructive="true"
      @cancel="closeDialog"
      @confirm="closeDialog"
    />
  </div>
</template>

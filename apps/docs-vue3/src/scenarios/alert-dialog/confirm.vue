<script setup>
import { ref } from 'vue';
import { Dialog, Button } from '@komerce-design/vue3';

const open = ref(false);
const result = ref('Belum ada aksi');

function onCancel() {
  result.value = 'Dibatalkan';
  open.value = false;
}

function onConfirm() {
  result.value = 'Diterbitkan';
  open.value = false;
}
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" @click="open = true">Terbitkan Produk</Button>
    <span data-testid="alert-dialog-result" class="kd:text-sm kd:text-foreground-muted">
      {{ result }}
    </span>
    <Dialog
      id="confirm-publish-dialog"
      role="alertdialog"
      :open="open"
      :show-footer="true"
      :close-on-backdrop-click="false"
      heading="Terbitkan produk ke katalog?"
      description="Produk akan langsung terlihat oleh seluruh pembeli."
      cancel-label="Batal"
      confirm-label="Ya, Terbitkan"
      :destructive="false"
      @cancel="onCancel"
      @confirm="onConfirm"
    />
  </div>
</template>

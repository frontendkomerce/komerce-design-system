<script setup>
import { ref } from 'vue';
import { Dialog, Button } from '@km-design-system/vue3';

const open = ref(false);
const result = ref('Belum ada aksi');

function onCancel() {
  result.value = 'Dibatalkan';
  open.value = false;
}

function onConfirm() {
  result.value = 'Dihapus';
  open.value = false;
}
</script>

<template>
  <div data-testid="scenario-dialog-confirm" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="destructive" @click="open = true">Hapus Produk</Button>
    <span data-testid="dialog-confirm-result" class="kd:text-sm kd:text-foreground-muted">
      {{ result }}
    </span>
    <Dialog
      id="confirm-delete-dialog"
      role="alertdialog"
      :open="open"
      :show-footer="true"
      :close-on-backdrop-click="false"
      heading="Hapus produk dari katalog?"
      description="Tindakan ini tidak dapat dibatalkan dan data produk akan dihapus permanen."
      cancel-label="Batal"
      confirm-label="Ya, Hapus"
      :destructive="true"
      @open-change="open = $event"
      @cancel="onCancel"
      @confirm="onConfirm"
    />
  </div>
</template>

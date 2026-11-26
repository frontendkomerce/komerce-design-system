<script>
import { Dialog, Button } from '@komerce-design/vue2';

export default {
  name: 'Vue2DialogConfirmScenario',
  components: { Dialog, Button },
  data() {
    return { open: false, result: 'Belum ada aksi' };
  },
  methods: {
    openDialog() {
      this.open = true;
    },
    setOpen(next) {
      this.open = next;
    },
    onCancel() {
      this.result = 'Dibatalkan';
      this.open = false;
    },
    onConfirm() {
      this.result = 'Dihapus';
      this.open = false;
    },
  },
};
</script>

<template>
  <div data-testid="scenario-dialog-confirm" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="destructive" :on-click="openDialog">Hapus Produk</Button>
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
      :on-open-change="setOpen"
      @open-change="setOpen"
      @cancel="onCancel"
      @confirm="onConfirm"
    />
  </div>
</template>

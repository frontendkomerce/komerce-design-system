<script>
import { Dialog, Button } from '@komerce-design/vue2';

export default {
  name: 'Vue2AlertDialogConfirmScenario',
  components: { Dialog, Button },
  data() {
    return { open: false, result: 'Belum ada aksi' };
  },
  methods: {
    openDialog() {
      this.open = true;
    },
    onCancel() {
      this.result = 'Dibatalkan';
      this.open = false;
    },
    onConfirm() {
      this.result = 'Diterbitkan';
      this.open = false;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" :on-click="openDialog">Terbitkan Produk</Button>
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

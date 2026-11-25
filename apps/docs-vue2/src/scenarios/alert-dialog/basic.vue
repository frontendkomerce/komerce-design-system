<script>
import { AlertDialog, Button } from '@komerce-design/vue2';

export default {
  name: 'Vue2AlertDialogBasicScenario',
  components: { AlertDialog, Button },
  data() {
    return {
      open: false,
    };
  },
  methods: {
    openDialog() {
      this.open = true;
    },
    closeDialog() {
      this.open = false;
    },
  },
};
</script>

<template>
  <div data-testid="scenario-alert-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="destructive" :on-click="openDialog">
      Hapus Produk
    </Button>
    <AlertDialog
      id="demo-alert-dialog"
      :open="open"
      heading="Hapus Produk?"
      description="Tindakan ini tidak dapat dibatalkan."
      cancel-label="Batal"
      confirm-label="Ya, Hapus"
      :destructive="true"
      :on-cancel="closeDialog"
      :on-confirm="closeDialog"
      @cancel="closeDialog"
      @confirm="closeDialog"
    />
  </div>
</template>

<script>
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
  InputText,
} from '@komerce-design/vue2';

export default {
  name: 'Vue2DialogBasicScenario',
  components: {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
    Button,
    InputText,
  },
  data() {
    return {
      open: false,
      name: 'Budi Santoso',
      savedName: 'Budi Santoso',
    };
  },
  methods: {
    openDialog() {
      this.open = true;
    },
    setOpen(next) {
      this.open = next;
    },
    setName(val) {
      this.name = val;
    },
    saveProfile() {
      this.savedName = this.name;
      this.open = false;
    },
  },
};
</script>

<template>
  <div data-testid="scenario-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" :on-click="openDialog">
      Edit Profil
    </Button>
    <span data-testid="dialog-basic-result" class="kd:text-sm kd:text-foreground-muted">
      Profil: {{ savedName }}
    </span>
    <Dialog id="demo-dialog-basic" :open="open" :on-open-change="setOpen" @open-change="setOpen">
      <DialogHeader>
        <DialogTitle>Edit Profil Mitra</DialogTitle>
        <DialogDescription>
          Perbarui informasi profil toko Anda. Klik simpan setelah selesai.
        </DialogDescription>
      </DialogHeader>
      <div class="kd:flex kd:flex-col kd:gap-3 kd:py-1">
        <InputText
          label="Nama Lengkap"
          :show-label="true"
          :value="name"
          :on-value-change="setName"
          @value-change="setName"
        />
      </div>
      <DialogFooter>
        <DialogClose>Batal</DialogClose>
        <Button variant="primary" :on-click="saveProfile">
          Simpan Perubahan
        </Button>
      </DialogFooter>
    </Dialog>
  </div>
</template>

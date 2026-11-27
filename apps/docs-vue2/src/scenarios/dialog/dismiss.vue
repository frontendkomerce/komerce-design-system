<script>
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
  SwitchButton,
} from '@komerce-design/vue2';

export default {
  name: 'Vue2DialogDismissScenario',
  components: {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
    Button,
    SwitchButton,
  },
  data() {
    return {
      open: false,
      closeOnBackdropClick: false,
      closeOnEscape: true,
      preventClose: false,
    };
  },
  methods: {
    openDialog() {
      this.open = true;
    },
    forceClose() {
      this.open = false;
    },
    setOpen(next) {
      this.open = next;
    },
    setBackdrop(v) {
      this.closeOnBackdropClick = v;
    },
    setEscape(v) {
      this.closeOnEscape = v;
    },
    setPrevent(v) {
      this.preventClose = v;
    },
  },
};
</script>

<template>
  <div data-testid="scenario-dialog-dismiss" class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <Button variant="secondary" :on-click="openDialog">
      Uji Kontrol Dismiss
    </Button>
    <SwitchButton size="small" :checked="closeOnBackdropClick" :on-checked-change="setBackdrop" @checked-change="setBackdrop">
      Close on Backdrop
    </SwitchButton>
    <SwitchButton size="small" :checked="closeOnEscape" :on-checked-change="setEscape" @checked-change="setEscape">
      Close on Escape
    </SwitchButton>
    <SwitchButton size="small" :checked="preventClose" :on-checked-change="setPrevent" @checked-change="setPrevent">
      Prevent Close
    </SwitchButton>
    <Dialog
      id="demo-dialog-dismiss"
      :open="open"
      :close-on-backdrop-click="closeOnBackdropClick"
      :close-on-escape="closeOnEscape"
      :prevent-close="preventClose"
      :on-open-change="setOpen"
      @open-change="setOpen"
    >
      <DialogHeader>
        <DialogTitle>Pengaturan Penutupan Modal</DialogTitle>
        <DialogDescription>
          Ubah switch di dalam atau di luar dialog untuk menguji closeOnBackdropClick, closeOnEscape, dan preventClose.
        </DialogDescription>
      </DialogHeader>
      <div class="kd:flex kd:flex-col kd:gap-2.5 kd:py-1">
        <SwitchButton size="small" :checked="closeOnBackdropClick" :on-checked-change="setBackdrop" @checked-change="setBackdrop">
          Izinkan tutup saat klik backdrop
        </SwitchButton>
        <SwitchButton size="small" :checked="closeOnEscape" :on-checked-change="setEscape" @checked-change="setEscape">
          Izinkan tutup dengan tombol Escape
        </SwitchButton>
        <SwitchButton size="small" :checked="preventClose" :on-checked-change="setPrevent" @checked-change="setPrevent">
          Kunci dialog (preventClose)
        </SwitchButton>
      </div>
      <DialogFooter>
        <DialogClose :disabled="preventClose">Tutup</DialogClose>
        <Button variant="primary" :on-click="forceClose">
          Selesai Paksa
        </Button>
      </DialogFooter>
    </Dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Button,
  SwitchButton,
} from '@km-design-system/vue3';

const open = ref(false);
const closeOnBackdropClick = ref(false);
const closeOnEscape = ref(true);
const preventClose = ref(false);
</script>

<template>
  <div data-testid="scenario-dialog-dismiss" class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <Button variant="secondary" @click="open = true">
      Uji Kontrol Dismiss
    </Button>
    <SwitchButton size="small" :checked="closeOnBackdropClick" @checked-change="closeOnBackdropClick = $event">
      Close on Backdrop
    </SwitchButton>
    <SwitchButton size="small" :checked="closeOnEscape" @checked-change="closeOnEscape = $event">
      Close on Escape
    </SwitchButton>
    <SwitchButton size="small" :checked="preventClose" @checked-change="preventClose = $event">
      Prevent Close
    </SwitchButton>
    <Dialog
      id="demo-dialog-dismiss"
      :open="open"
      :close-on-backdrop-click="closeOnBackdropClick"
      :close-on-escape="closeOnEscape"
      :prevent-close="preventClose"
      @open-change="open = $event"
    >
      <DialogHeader>
        <DialogTitle>Pengaturan Penutupan Modal</DialogTitle>
        <DialogDescription>
          Ubah switch di dalam atau di luar dialog untuk menguji closeOnBackdropClick, closeOnEscape, dan preventClose.
        </DialogDescription>
      </DialogHeader>
      <div class="kd:flex kd:flex-col kd:gap-2.5 kd:py-1">
        <SwitchButton size="small" :checked="closeOnBackdropClick" @checked-change="closeOnBackdropClick = $event">
          Izinkan tutup saat klik backdrop
        </SwitchButton>
        <SwitchButton size="small" :checked="closeOnEscape" @checked-change="closeOnEscape = $event">
          Izinkan tutup dengan tombol Escape
        </SwitchButton>
        <SwitchButton size="small" :checked="preventClose" @checked-change="preventClose = $event">
          Kunci dialog (preventClose)
        </SwitchButton>
      </div>
      <DialogFooter>
        <DialogClose :disabled="preventClose">Tutup</DialogClose>
        <Button variant="primary" @click="open = false">
          Selesai Paksa
        </Button>
      </DialogFooter>
    </Dialog>
  </div>
</template>

<script setup>
import { BubbleChat } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <BubbleChat direction="incoming">
      Halo kak, apakah paket dengan resi JNE12345 sudah dikirim?
    </BubbleChat>
    <BubbleChat direction="outgoing">
      Halo! Paket sudah dijemput kurir pukul 14.00 WIB hari ini.
    </BubbleChat>
  </div>
</template>

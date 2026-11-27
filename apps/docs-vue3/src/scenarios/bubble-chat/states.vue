<script setup>
import { BubbleChat } from '@komerce-design/vue3';
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <BubbleChat direction="outgoing" state="default">
      Pesan terkirim normal ke pelanggan.
    </BubbleChat>
    <BubbleChat direction="outgoing" state="error">
      Gagal mengirim pesan. Ketuk untuk mencoba lagi.
    </BubbleChat>
  </div>
</template>

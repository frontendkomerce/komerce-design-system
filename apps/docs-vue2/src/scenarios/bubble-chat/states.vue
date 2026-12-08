<script>
import { BubbleChat } from '@km-design-system/vue2';

export default {
  name: 'Vue2BubbleChatStatesScenario',
  components: { BubbleChat },
};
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

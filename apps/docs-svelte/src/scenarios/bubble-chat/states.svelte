<script lang="ts">
  import { BubbleChat } from '@km-design-system/svelte';
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <BubbleChat direction="outgoing" state="default">
    Pesan terkirim normal ke pelanggan.
  </BubbleChat>
  <BubbleChat direction="outgoing" state="error">
    Gagal mengirim pesan. Ketuk untuk mencoba lagi.
  </BubbleChat>
</div>

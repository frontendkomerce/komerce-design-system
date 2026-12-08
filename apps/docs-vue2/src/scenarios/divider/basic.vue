<script>
import { Divider } from '@km-design-system/vue2';

export default {
  name: 'Vue2DividerBasicScenario',
  components: { Divider },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-col kd:gap-2">
      <span class="kd:text-sm kd:text-foreground-default">Bagian Atas</span>
      <Divider orientation="horizontal" />
      <span class="kd:text-sm kd:text-foreground-default">Bagian Bawah</span>
    </div>
    <div class="kd:flex kd:h-6 kd:items-center kd:gap-3">
      <span class="kd:text-sm">JNE</span>
      <Divider orientation="vertical" />
      <span class="kd:text-sm">SiCepat</span>
      <Divider orientation="vertical" />
      <span class="kd:text-sm">J&amp;T</span>
    </div>
  </div>
</template>

<script>
import { Button, Progressbar } from '@komerce-design/vue2';

export default {
  name: 'Vue2ProgressbarBasicScenario',
  components: { Button, Progressbar },
  data() {
    return { value: 40 };
  },
  methods: {
    dec() {
      this.value = Math.max(0, this.value - 20);
    },
    inc() {
      this.value = Math.min(100, this.value + 20);
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-4">
    <Progressbar :value="value" label="Proses unggah produk" :show-label="true" :show-percentage="true" />
    <div class="kd:flex kd:items-center kd:gap-2">
      <Button variant="outline" size="small" :on-click="dec">-20%</Button>
      <Button variant="primary" size="small" :on-click="inc">+20%</Button>
    </div>
  </div>
</template>

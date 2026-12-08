<script setup>
import { ref } from 'vue';
import { Button, Progressbar } from '@km-design-system/vue3';

const value = ref(40);
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-4">
    <Progressbar :value="value" label="Proses unggah produk" :show-label="true" :show-percentage="true" />
    <div class="kd:flex kd:items-center kd:gap-2">
      <Button variant="outline" size="small" @click="value = Math.max(0, value - 20)">-20%</Button>
      <Button variant="primary" size="small" @click="value = Math.min(100, value + 20)">+20%</Button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { MenuItem } from '@komerce-design/vue3';

const expanded = ref(false);
</script>

<template>
  <div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
    <MenuItem label="Pesanan Masuk" :active="true" :show-badge="true" badge-label="12" />
    <MenuItem
      label="Pengaturan Kurir"
      :has-submenu="true"
      :expanded="expanded"
      @click="expanded = !expanded"
    >
      <span>JNE &amp; SiCepat</span>
    </MenuItem>
    <MenuItem label="Laporan Terkunci" :disabled="true" />
  </div>
</template>

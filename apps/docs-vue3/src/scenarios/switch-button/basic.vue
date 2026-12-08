<script setup>
import { ref } from 'vue';
import { SwitchButton } from '@km-design-system/vue3';

const enabled = ref(false);
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <SwitchButton :checked="enabled" @checked-change="(v) => (enabled = v)">
      Aktifkan notifikasi pesanan
    </SwitchButton>
    <span data-testid="switch-status" class="kd:text-sm kd:text-foreground-muted">
      {{ enabled ? 'Aktif' : 'Nonaktif' }}
    </span>
  </div>
</template>

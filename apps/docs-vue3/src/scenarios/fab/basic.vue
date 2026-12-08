<script setup>
import { ref } from 'vue';
import { FAB } from '@km-design-system/vue3';

const count = ref(0);
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <FAB
      placement="inline"
      aria-label="Tambah produk baru"
      @click="count += 1"
    />
    <span data-testid="fab-click-count" class="kd:text-sm kd:text-foreground-muted">
      Klik: {{ count }}
    </span>
  </div>
</template>

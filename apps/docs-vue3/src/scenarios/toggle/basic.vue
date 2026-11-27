<script setup>
import { ref } from 'vue';
import { Toggle } from '@komerce-design/vue3';

const pressed = ref(false);
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <Toggle :pressed="pressed" @pressed-change="(v) => (pressed = v)">
      Mode Ringkas
    </Toggle>
    <span data-testid="toggle-status" class="kd:text-sm kd:text-foreground-muted">
      Status: {{ pressed ? 'Aktif' : 'Nonaktif' }}
    </span>
  </div>
</template>

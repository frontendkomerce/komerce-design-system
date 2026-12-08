<script setup>
import { FAB } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <FAB placement="inline" disabled aria-label="FAB nonaktif" />
    <FAB placement="inline" size="extended" disabled>
      Nonaktif
    </FAB>
  </div>
</template>

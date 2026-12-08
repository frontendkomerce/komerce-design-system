<script setup>
import { Button, Tooltip } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4 kd:py-4">
    <Tooltip text="Salin nomor resi ke clipboard" position="top">
      <Button variant="outline">Arahkan kursor atau fokus</Button>
    </Tooltip>
  </div>
</template>

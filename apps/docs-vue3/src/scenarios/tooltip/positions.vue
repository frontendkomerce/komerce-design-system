<script setup>
import { Button, Tooltip } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4 kd:py-4">
    <Tooltip text="Posisi atas" position="top">
      <Button variant="outline" size="small">Atas</Button>
    </Tooltip>
    <Tooltip text="Posisi bawah" position="bottom">
      <Button variant="outline" size="small">Bawah</Button>
    </Tooltip>
    <Tooltip text="Posisi kiri" position="left">
      <Button variant="outline" size="small">Kiri</Button>
    </Tooltip>
    <Tooltip text="Posisi kanan" position="right">
      <Button variant="outline" size="small">Kanan</Button>
    </Tooltip>
  </div>
</template>

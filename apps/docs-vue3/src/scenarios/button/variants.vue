<script setup>
import { Button } from '@km-design-system/vue3';
</script>

<template>
  <div data-testid="scenario-button-variants" class="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
    <Button variant="primary">Utama</Button>
    <Button variant="secondary">Sekunder</Button>
    <Button variant="outline">Garis Tepi</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="destructive">Hapus</Button>
    <Button variant="link">Tautan</Button>
  </div>
</template>

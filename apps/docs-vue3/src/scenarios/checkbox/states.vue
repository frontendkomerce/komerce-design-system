<script setup>
import { Checkbox } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
      <Checkbox size="small" :checked="true">Ukuran small</Checkbox>
      <Checkbox size="medium" :checked="true">Ukuran medium</Checkbox>
      <Checkbox size="large" :checked="true">Ukuran large</Checkbox>
    </div>
    <Checkbox disabled>Opsi tidak tersedia</Checkbox>
    <Checkbox :error="true" error-message="Persetujuan ini wajib dicentang.">
      Konfirmasi pengiriman
    </Checkbox>
  </div>
</template>

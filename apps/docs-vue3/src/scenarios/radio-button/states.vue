<script setup>
import { RadioButton } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
      <RadioButton name="size-vue3" value="sm" size="small" :checked="true">Small</RadioButton>
      <RadioButton name="size-vue3" value="md" size="medium">Medium</RadioButton>
      <RadioButton name="size-vue3" value="lg" size="large">Large</RadioButton>
    </div>
    <RadioButton name="disabled-vue3" value="off" disabled>
      Kurir tidak tersedia
    </RadioButton>
    <RadioButton name="error-vue3" value="err" :error="true" error-message="Pilih salah satu metode pengiriman.">
      Wajib dipilih
    </RadioButton>
  </div>
</template>

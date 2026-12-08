<script setup>
import { InputImageUploader } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:max-w-md">
    <InputImageUploader
      label="Foto Produk Utama"
      primary-text="Unggah foto produk"
      supporting-text="JPG atau PNG, rasio 1:1 disarankan."
      choose-text="Pilih Gambar"
    />
  </div>
</template>

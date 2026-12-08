<script setup>
import { InputFileDropZone } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:max-w-md">
    <InputFileDropZone
      label="Unggah Manifest Pengiriman"
      primary-text="Tarik &amp; lepas berkas di sini"
      supporting-text="Mendukung CSV atau XLSX hingga 10 MB."
      browse-text="Pilih Berkas"
    />
  </div>
</template>

<script setup>
import { InputMultipleFileUpload, InputMultipleFileUploadItem } from '@km-design-system/vue3';
</script>

<template>
  <div class="kd:max-w-md">
    <InputMultipleFileUpload
      label="Lampiran Bukti Retur"
      instruction="Pilih satu atau beberapa berkas sekaligus."
      browse-text="Tambah Berkas"
      file-count="2 berkas terlampir"
    >
      <InputMultipleFileUploadItem status="completed" status-text="420 KB">foto-paket-1.jpg</InputMultipleFileUploadItem>
      <InputMultipleFileUploadItem status="completed" status-text="180 KB">resi-retur.pdf</InputMultipleFileUploadItem>
    </InputMultipleFileUpload>
  </div>
</template>

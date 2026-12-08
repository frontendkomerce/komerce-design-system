<script setup>
import { ref } from 'vue';
import { InputFileInput } from '@km-design-system/vue3';

const fileName = ref('');
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
    <InputFileInput
      label="Dokumen Invoice"
      button-text="Pilih Berkas"
      placeholder="Belum ada berkas dipilih"
      hint="Format PDF atau PNG, maks. 5 MB."
      :file-name="fileName"
      @file-name-change="(v) => (fileName = v)"
    />
  </div>
</template>

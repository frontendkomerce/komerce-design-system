<script>
import { InputFileInput } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputFileInputBasicScenario',
  components: { InputFileInput },
  data() {
    return { fileName: '' };
  },
  methods: {
    onFileNameChange(v) {
      this.fileName = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
    <InputFileInput
      label="Dokumen Invoice"
      button-text="Pilih Berkas"
      placeholder="Belum ada berkas dipilih"
      hint="Format PDF atau PNG, maks. 5 MB."
      :file-name="fileName"
      @file-name-change="onFileNameChange"
    />
  </div>
</template>

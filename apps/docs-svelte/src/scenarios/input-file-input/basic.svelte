<script lang="ts">
  import { InputFileInput } from '@km-design-system/svelte';

  let fileName = $state('');
</script>

<div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
  <InputFileInput
    label="Dokumen Invoice"
    buttonText="Pilih Berkas"
    placeholder="Belum ada berkas dipilih"
    hint="Format PDF atau PNG, maks. 5 MB."
    {fileName}
    onFileNameChange={(v) => (fileName = v)}
  />
</div>

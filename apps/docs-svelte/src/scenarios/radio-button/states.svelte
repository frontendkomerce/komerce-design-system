<script lang="ts">
  import { RadioButton } from '@km-design-system/svelte';
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
    <RadioButton name="size-svelte" value="sm" size="small" checked>Small</RadioButton>
    <RadioButton name="size-svelte" value="md" size="medium">Medium</RadioButton>
    <RadioButton name="size-svelte" value="lg" size="large">Large</RadioButton>
  </div>
  <RadioButton name="disabled-svelte" value="off" disabled>
    Kurir tidak tersedia
  </RadioButton>
  <RadioButton name="error-svelte" value="err" error errorMessage="Pilih salah satu metode pengiriman.">
    Wajib dipilih
  </RadioButton>
</div>

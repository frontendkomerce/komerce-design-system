<script>
import { RadioButton } from '@km-design-system/vue2';

export default {
  name: 'Vue2RadioButtonStatesScenario',
  components: { RadioButton },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
      <RadioButton name="size-vue2" value="sm" size="small" :checked="true">Small</RadioButton>
      <RadioButton name="size-vue2" value="md" size="medium">Medium</RadioButton>
      <RadioButton name="size-vue2" value="lg" size="large">Large</RadioButton>
    </div>
    <RadioButton name="disabled-vue2" value="off" :disabled="true">
      Kurir tidak tersedia
    </RadioButton>
    <RadioButton name="error-vue2" value="err" :error="true" error-message="Pilih salah satu metode pengiriman.">
      Wajib dipilih
    </RadioButton>
  </div>
</template>

<script>
import { SwitchButton } from '@km-design-system/vue2';

export default {
  name: 'Vue2SwitchButtonStatesScenario',
  components: { SwitchButton },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
      <SwitchButton size="small" :checked="true">Small</SwitchButton>
      <SwitchButton size="medium" :checked="true">Medium</SwitchButton>
      <SwitchButton size="large" :checked="true">Large</SwitchButton>
    </div>
    <SwitchButton label-position="left" :checked="true">Label di kiri</SwitchButton>
    <SwitchButton :disabled="true">Fitur nonaktif</SwitchButton>
  </div>
</template>

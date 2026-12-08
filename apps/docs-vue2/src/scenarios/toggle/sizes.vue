<script>
import { Toggle } from '@km-design-system/vue2';

export default {
  name: 'Vue2ToggleSizesScenario',
  components: { Toggle },
};
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <Toggle size="small">Small</Toggle>
    <Toggle size="medium" :pressed="true">Medium</Toggle>
    <Toggle size="large">Large</Toggle>
    <Toggle :disabled="true">Nonaktif</Toggle>
  </div>
</template>

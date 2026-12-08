<script>
import { Toggle, ToggleGroup } from '@km-design-system/vue2';

export default {
  name: 'Vue2ToggleGroupSizesScenario',
  components: { Toggle, ToggleGroup },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <ToggleGroup size="small" aria-label="Ukuran small">
      <Toggle size="small" :pressed="true">Kiri</Toggle>
      <Toggle size="small">Tengah</Toggle>
      <Toggle size="small">Kanan</Toggle>
    </ToggleGroup>
    <ToggleGroup size="medium" aria-label="Ukuran medium">
      <Toggle size="medium" :pressed="true">Kiri</Toggle>
      <Toggle size="medium">Tengah</Toggle>
      <Toggle size="medium">Kanan</Toggle>
    </ToggleGroup>
    <ToggleGroup size="large" aria-label="Ukuran large">
      <Toggle size="large" :pressed="true">Kiri</Toggle>
      <Toggle size="large">Tengah</Toggle>
      <Toggle size="large">Kanan</Toggle>
    </ToggleGroup>
  </div>
</template>

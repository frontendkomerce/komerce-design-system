<script>
import { FAB } from '@km-design-system/vue2';

export default {
  name: 'Vue2FabDisabledScenario',
  components: { FAB },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <FAB placement="inline" :disabled="true" aria-label="FAB nonaktif" />
    <FAB placement="inline" size="extended" :disabled="true">
      Nonaktif
    </FAB>
  </div>
</template>

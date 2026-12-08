<script>
import { Spinner } from '@km-design-system/vue2';

export default {
  name: 'Vue2SpinnerVariantsScenario',
  components: { Spinner },
};
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
    <Spinner size="12" aria-label="Ukuran 12" />
    <Spinner size="16" variant="success" aria-label="Ukuran 16" />
    <Spinner size="24" variant="warning" :track="true" aria-label="Ukuran 24" />
    <Spinner size="32" variant="destructive" :track="true" aria-label="Ukuran 32" />
  </div>
</template>

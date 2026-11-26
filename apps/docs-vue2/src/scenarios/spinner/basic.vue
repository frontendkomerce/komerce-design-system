<script>
import { Spinner } from '@komerce-design/vue2';

export default {
  name: 'Vue2SpinnerBasicScenario',
  components: { Spinner },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-6">
    <Spinner aria-label="Memuat data">Memuat data pesanan...</Spinner>
  </div>
</template>

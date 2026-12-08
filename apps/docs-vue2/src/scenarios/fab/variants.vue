<script>
import { FAB } from '@km-design-system/vue2';

export default {
  name: 'Vue2FabVariantsScenario',
  components: { FAB },
};
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <FAB placement="inline" variant="primary" size="small" aria-label="Primary kecil" />
    <FAB placement="inline" variant="secondary" size="regular" aria-label="Secondary reguler" />
    <FAB placement="inline" variant="outline" size="large" aria-label="Outline besar" />
    <FAB placement="inline" variant="primary" size="extended">
      Tambah Pesanan
    </FAB>
  </div>
</template>

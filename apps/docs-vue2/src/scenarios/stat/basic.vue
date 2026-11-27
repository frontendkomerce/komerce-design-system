<script>
import { Stat } from '@komerce-design/vue2';

export default {
  name: 'Vue2StatBasicScenario',
  components: { Stat },
};
</script>

<template>
  <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-8">
    <Stat label="Pesanan Hari Ini" value="1.248" size="sm" />
    <Stat label="Total Omzet" value="Rp 48,5 jt" size="md" />
    <Stat label="Tingkat Sukses" value="98,4%" size="lg" :reversed="true" />
    <Stat label="Retur" value="12" size="md" :muted="true" />
  </div>
</template>

<script>
import { MenuItem } from '@komerce-design/vue2';

export default {
  name: 'Vue2MenuItemBasicScenario',
  components: { MenuItem },
  data() {
    return { expanded: false };
  },
  methods: {
    toggle() {
      this.expanded = !this.expanded;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
    <MenuItem label="Pesanan Masuk" :active="true" :show-badge="true" badge-label="12" />
    <MenuItem
      label="Pengaturan Kurir"
      :has-submenu="true"
      :expanded="expanded"
      :on-click="toggle"
    >
      <span>JNE &amp; SiCepat</span>
    </MenuItem>
    <MenuItem label="Laporan Terkunci" :disabled="true" />
  </div>
</template>

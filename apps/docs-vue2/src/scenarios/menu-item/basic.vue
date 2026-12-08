<script>
import { IconPlaceholder, Menu, MenuItem } from '@km-design-system/vue2';

export default {
  name: 'Vue2MenuItemBasicScenario',
  components: { IconPlaceholder, Menu, MenuItem },
  data() {
    return { active: 'dashboard' };
  },
};
</script>

<template>
  <div class="kd:w-64 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
    <Menu aria-label="Navigasi utama">
      <MenuItem label="Dashboard" variant="primary" :active="active === 'dashboard'" :show-badge="true" badge-label="Baru" @click="active = 'dashboard'">
        <IconPlaceholder slot="leadingIcon" />
      </MenuItem>
      <MenuItem label="Produk" variant="primary" :has-submenu="true" :default-expanded="true" :has-active-child="active === 'list' || active === 'orders'" :show-badge="true" badge-label="4">
        <IconPlaceholder slot="leadingIcon" />
        <MenuItem label="Daftar Produk" :active="active === 'list'" @click="active = 'list'" />
        <MenuItem label="Pesanan Link" href="#orders" :active="active === 'orders'" @click="active = 'orders'" />
      </MenuItem>
      <MenuItem label="Laporan Terkunci" :disabled="true">
        <IconPlaceholder slot="leadingIcon" />
      </MenuItem>
    </Menu>
  </div>
</template>

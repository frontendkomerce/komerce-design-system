<script lang="ts">
  import { IconPlaceholder, Menu, MenuItem } from '@km-design-system/svelte';

  let active = $state('dashboard');
</script>

<div class="kd:w-64 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
  <Menu ariaLabel="Navigasi utama">
    <MenuItem label="Dashboard" variant="primary" active={active === 'dashboard'} showBadge badgeLabel="Baru" onClick={() => (active = 'dashboard')}>
      {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
    </MenuItem>
    <MenuItem label="Produk" variant="primary" hasSubmenu defaultExpanded hasActiveChild={active === 'list' || active === 'orders'} showBadge badgeLabel="4">
      {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
      <MenuItem label="Daftar Produk" active={active === 'list'} onClick={() => (active = 'list')} />
      <MenuItem label="Pesanan Link" href="#orders" active={active === 'orders'} onClick={() => (active = 'orders')} />
    </MenuItem>
    <MenuItem label="Laporan Terkunci" disabled>
      {#snippet leadingIcon()}<IconPlaceholder />{/snippet}
    </MenuItem>
  </Menu>
</div>

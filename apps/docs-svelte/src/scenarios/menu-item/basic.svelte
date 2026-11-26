<script lang="ts">
  import { MenuItem } from '@komerce-design/svelte';

  let expanded = $state(false);
</script>

<div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
  <MenuItem label="Pesanan Masuk" active showBadge badgeLabel="12" />
  <MenuItem
    label="Pengaturan Kurir"
    hasSubmenu
    {expanded}
    onClick={() => (expanded = !expanded)}
  >
    <span>JNE &amp; SiCepat</span>
  </MenuItem>
  <MenuItem label="Laporan Terkunci" disabled />
</div>

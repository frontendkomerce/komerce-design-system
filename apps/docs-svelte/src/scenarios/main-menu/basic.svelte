<script lang="ts">
  import { MainMenu } from '@komerce-design/svelte';

  let active = $state('dashboard');
</script>

<div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
  <MainMenu active={active === 'dashboard'} onClick={() => (active = 'dashboard')}>
    Dashboard
  </MainMenu>
  <MainMenu active={active === 'orders'} showBadge badgeLabel="8" onClick={() => (active = 'orders')}>
    Pesanan
  </MainMenu>
  <MainMenu disabled>Arsip</MainMenu>
  <span data-testid="main-menu-active" class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
    Aktif: {active}
  </span>
</div>

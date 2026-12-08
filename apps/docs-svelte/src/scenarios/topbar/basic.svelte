<script lang="ts">
  import { Badge, Topbar, TopbarContent, TopbarTrigger } from '@km-design-system/svelte';

  let toggled = $state(0);
</script>

<div class="kd:flex kd:flex-col kd:gap-2">
  <Topbar ariaLabel="Header aplikasi">
    <TopbarTrigger ariaLabel="Buka menu navigasi" onClick={() => (toggled += 1)} />
    <TopbarContent>
      <span class="kd:text-sm kd:font-semibold">Komerce Seller</span>
      <Badge variant="success">Live</Badge>
    </TopbarContent>
  </Topbar>
  <span data-testid="topbar-clicks" class="kd:text-xs kd:text-foreground-muted">
    Trigger diklik: {toggled}
  </span>
</div>

<script lang="ts">
  import { Button, MainMenu, Sidebar, SidebarBrand, SidebarNav, SidebarSection } from '@komerce-design/svelte';

  let expanded = $state(true);
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <div>
    <Button variant="outline" size="small" onClick={() => (expanded = !expanded)}>
      {expanded ? 'Ciutkan Sidebar' : 'Lebarkan Sidebar'}
    </Button>
  </div>
  <div class="kd:h-56 kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default">
    <Sidebar {expanded} ariaLabel="Navigasi utama">
      <SidebarBrand {expanded}>Komerce</SidebarBrand>
      <SidebarNav {expanded}>
        <SidebarSection label="Menu" {expanded}>
          <MainMenu active showLabel={expanded} showTrailingIcon={false}>Dashboard</MainMenu>
          <MainMenu showLabel={expanded} showTrailingIcon={false}>Pesanan</MainMenu>
        </SidebarSection>
      </SidebarNav>
    </Sidebar>
  </div>
</div>

<script lang="ts">
  import { Button, Menu, MenuItem, Sidebar, SidebarBrand, SidebarNav, SidebarSection } from '@km-design-system/svelte';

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
          <Menu>
            <MenuItem label="Dashboard" variant="primary" active showLabel={expanded} />
            <MenuItem label="Pesanan" variant="primary" showLabel={expanded} />
          </Menu>
        </SidebarSection>
      </SidebarNav>
    </Sidebar>
  </div>
</div>

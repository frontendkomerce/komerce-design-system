<script>
import { Button, Menu, MenuItem, Sidebar, SidebarBrand, SidebarNav, SidebarSection } from '@komerce-design/vue2';

export default {
  name: 'Vue2SidebarBasicScenario',
  components: { Button, Menu, MenuItem, Sidebar, SidebarBrand, SidebarNav, SidebarSection },
  data() {
    return { expanded: true };
  },
  methods: {
    toggle() {
      this.expanded = !this.expanded;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <div>
      <Button variant="outline" size="small" :on-click="toggle">
        {{ expanded ? 'Ciutkan Sidebar' : 'Lebarkan Sidebar' }}
      </Button>
    </div>
    <div class="kd:h-56 kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default">
      <Sidebar :expanded="expanded" aria-label="Navigasi utama">
        <SidebarBrand :expanded="expanded">Komerce</SidebarBrand>
        <SidebarNav :expanded="expanded">
          <SidebarSection label="Menu" :expanded="expanded">
            <Menu>
              <MenuItem label="Dashboard" variant="primary" :active="true" :show-label="expanded" />
              <MenuItem label="Pesanan" variant="primary" :show-label="expanded" />
            </Menu>
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
    </div>
  </div>
</template>

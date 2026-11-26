<script>
import { Button, MainMenu, Sidebar, SidebarBrand, SidebarNav, SidebarSection } from '@komerce-design/vue2';

export default {
  name: 'Vue2SidebarBasicScenario',
  components: { Button, MainMenu, Sidebar, SidebarBrand, SidebarNav, SidebarSection },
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
            <MainMenu :active="true" :show-label="expanded" :show-trailing-icon="false">Dashboard</MainMenu>
            <MainMenu :show-label="expanded" :show-trailing-icon="false">Pesanan</MainMenu>
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
    </div>
  </div>
</template>

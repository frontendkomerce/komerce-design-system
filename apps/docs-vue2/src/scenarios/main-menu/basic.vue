<script>
import { MainMenu } from '@komerce-design/vue2';

export default {
  name: 'Vue2MainMenuBasicScenario',
  components: { MainMenu },
  data() {
    return { active: 'dashboard' };
  },
  methods: {
    setActive(next) {
      this.active = next;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
    <MainMenu :active="active === 'dashboard'" :on-click="() => setActive('dashboard')">Dashboard</MainMenu>
    <MainMenu :active="active === 'orders'" :show-badge="true" badge-label="8" :on-click="() => setActive('orders')">
      Pesanan
    </MainMenu>
    <MainMenu :disabled="true">Arsip</MainMenu>
    <span data-testid="main-menu-active" class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
      Aktif: {{ active }}
    </span>
  </div>
</template>

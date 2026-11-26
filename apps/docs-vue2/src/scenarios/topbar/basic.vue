<script>
import { Badge, Topbar, TopbarContent, TopbarTrigger } from '@komerce-design/vue2';

export default {
  name: 'Vue2TopbarBasicScenario',
  components: { Badge, Topbar, TopbarContent, TopbarTrigger },
  data() {
    return { toggled: 0 };
  },
  methods: {
    increment() {
      this.toggled += 1;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-2">
    <Topbar aria-label="Header aplikasi">
      <TopbarTrigger aria-label="Buka menu navigasi" :on-click="increment" />
      <TopbarContent>
        <span class="kd:text-sm kd:font-semibold">Komerce Seller</span>
        <Badge variant="success">Live</Badge>
      </TopbarContent>
    </Topbar>
    <span data-testid="topbar-clicks" class="kd:text-xs kd:text-foreground-muted">
      Trigger diklik: {{ toggled }}
    </span>
  </div>
</template>

<script>
import { SwitchButton } from '@km-design-system/vue2';

export default {
  name: 'Vue2SwitchButtonBasicScenario',
  components: { SwitchButton },
  data() {
    return { enabled: false };
  },
  methods: {
    onCheckedChange(next) {
      this.enabled = next;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <SwitchButton :checked="enabled" @checked-change="onCheckedChange">
      Aktifkan notifikasi pesanan
    </SwitchButton>
    <span data-testid="switch-status" class="kd:text-sm kd:text-foreground-muted">
      {{ enabled ? 'Aktif' : 'Nonaktif' }}
    </span>
  </div>
</template>

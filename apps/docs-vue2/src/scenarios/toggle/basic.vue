<script>
import { Toggle } from '@km-design-system/vue2';

export default {
  name: 'Vue2ToggleBasicScenario',
  components: { Toggle },
  data() {
    return { pressed: false };
  },
  methods: {
    onPressedChange(next) {
      this.pressed = next;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <Toggle :pressed="pressed" @pressed-change="onPressedChange">
      Mode Ringkas
    </Toggle>
    <span data-testid="toggle-status" class="kd:text-sm kd:text-foreground-muted">
      Status: {{ pressed ? 'Aktif' : 'Nonaktif' }}
    </span>
  </div>
</template>

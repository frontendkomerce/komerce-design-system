<script>
import { Button } from '@komerce-design/vue2';

export default {
  name: 'Vue2ButtonDisabledScenario',
  components: { Button },
  data() {
    return {
      count: 0,
    };
  },
  methods: {
    increment() {
      this.count += 1;
    },
  },
};
</script>

<template>
  <div data-testid="scenario-button-disabled" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" :disabled="true" :on-click="increment">
      Tidak Aktif
    </Button>
    <span data-testid="disabled-click-count" class="kd:text-sm kd:text-foreground-muted">
      Klik: {{ count }}
    </span>
  </div>
</template>

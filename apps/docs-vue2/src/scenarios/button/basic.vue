<script>
import { Button } from '@komerce-design/vue2';

export default {
  name: 'Vue2ButtonBasicScenario',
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
  <div data-testid="scenario-button-basic" class="flex items-center gap-4">
    <Button variant="primary" :on-click="increment">
      Simpan Perubahan
    </Button>
    <span data-testid="button-click-count" class="text-sm text-foreground-muted">
      Klik: {{ count }}
    </span>
  </div>
</template>

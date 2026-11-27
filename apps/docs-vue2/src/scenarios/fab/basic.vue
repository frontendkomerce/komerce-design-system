<script>
import { FAB } from '@komerce-design/vue2';

export default {
  name: 'Vue2FabBasicScenario',
  components: { FAB },
  data() {
    return { count: 0 };
  },
  methods: {
    increment() {
      this.count += 1;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4">
    <FAB
      placement="inline"
      aria-label="Tambah produk baru"
      :on-click="increment"
    />
    <span data-testid="fab-click-count" class="kd:text-sm kd:text-foreground-muted">
      Klik: {{ count }}
    </span>
  </div>
</template>

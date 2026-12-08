<script setup>
import { ref } from 'vue';
import { Button } from '@km-design-system/vue3';

const count = ref(0);

function increment() {
  count.value += 1;
}
</script>

<template>
  <div data-testid="scenario-button-disabled" class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <Button variant="primary" disabled @click="increment">
      Simpan Nonaktif
    </Button>
    <Button variant="outline" disabled>
      Batal Nonaktif
    </Button>
    <span data-testid="disabled-click-count" class="kd:text-sm kd:text-foreground-muted">
      Klik: {{ count }}
    </span>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Button } from '@km-design-system/vue3';

const count = ref(0);

function increment() {
  count.value += 1;
}
</script>

<template>
  <div data-testid="scenario-button-basic" class="kd:flex kd:items-center kd:gap-4">
    <Button variant="primary" @click="increment">
      Simpan Perubahan
    </Button>
    <span data-testid="button-click-count" class="kd:text-sm kd:text-foreground-muted">
      Klik: {{ count }}
    </span>
  </div>
</template>

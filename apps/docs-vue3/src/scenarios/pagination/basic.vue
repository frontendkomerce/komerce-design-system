<script setup>
import { ref } from 'vue';
import { Pagination } from '@km-design-system/vue3';

const page = ref(1);
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Pagination
      :current-page="page"
      :total-pages="5"
      previous-label="Sebelumnya"
      next-label="Berikutnya"
      @page-change="(p) => (page = p)"
    />
    <span data-testid="pagination-current" class="kd:text-sm kd:text-foreground-muted">
      Halaman aktif: {{ page }}
    </span>
  </div>
</template>

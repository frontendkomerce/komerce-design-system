<script>
import { Pagination } from '@km-design-system/vue2';

export default {
  name: 'Vue2PaginationBasicScenario',
  components: { Pagination },
  data() {
    return { page: 1 };
  },
  methods: {
    onPageChange(p) {
      this.page = p;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Pagination
      :current-page="page"
      :total-pages="5"
      previous-label="Sebelumnya"
      next-label="Berikutnya"
      :on-page-change="onPageChange"
    />
    <span data-testid="pagination-current" class="kd:text-sm kd:text-foreground-muted">
      Halaman aktif: {{ page }}
    </span>
  </div>
</template>

<script lang="ts">
  import { Pagination } from '@km-design-system/svelte';

  let page = $state(1);
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <Pagination
    currentPage={page}
    totalPages={5}
    previousLabel="Sebelumnya"
    nextLabel="Berikutnya"
    onPageChange={(p) => (page = p)}
  />
  <span data-testid="pagination-current" class="kd:text-sm kd:text-foreground-muted">
    Halaman aktif: {page}
  </span>
</div>

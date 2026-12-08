<script lang="ts">
  import { FAB } from '@km-design-system/svelte';

  let count = $state(0);
</script>

<div class="kd:flex kd:items-center kd:gap-4">
  <FAB
    placement="inline"
    ariaLabel="Tambah produk baru"
    onClick={() => (count += 1)}
  />
  <span data-testid="fab-click-count" class="kd:text-sm kd:text-foreground-muted">
    Klik: {count}
  </span>
</div>

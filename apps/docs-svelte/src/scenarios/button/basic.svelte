<script lang="ts">
  import { Button } from '@km-design-system/svelte';

  let count = $state(0);
</script>

<div data-testid="scenario-button-basic" class="kd:flex kd:items-center kd:gap-4">
  <Button variant="primary" onClick={() => (count += 1)}>
    Simpan Perubahan
  </Button>
  <span data-testid="button-click-count" class="kd:text-sm kd:text-foreground-muted">
    Klik: {count}
  </span>
</div>

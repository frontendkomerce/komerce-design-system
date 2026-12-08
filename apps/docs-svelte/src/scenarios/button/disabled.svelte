<script lang="ts">
  import { Button } from '@km-design-system/svelte';

  let count = $state(0);
</script>

<div data-testid="scenario-button-disabled" class="kd:flex kd:items-center kd:gap-4">
  <Button variant="primary" disabled={true} onClick={() => (count += 1)}>
    Tidak Aktif
  </Button>
  <span data-testid="disabled-click-count" class="kd:text-sm kd:text-foreground-muted">
    Klik: {count}
  </span>
</div>

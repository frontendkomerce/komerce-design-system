<script lang="ts">
  import { Toggle } from '@km-design-system/svelte';

  let pressed = $state(false);
</script>

<div class="kd:flex kd:items-center kd:gap-4">
  <Toggle {pressed} onPressedChange={(v) => (pressed = v)}>
    Mode Ringkas
  </Toggle>
  <span data-testid="toggle-status" class="kd:text-sm kd:text-foreground-muted">
    Status: {pressed ? 'Aktif' : 'Nonaktif'}
  </span>
</div>

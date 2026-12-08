<script lang="ts">
  import { Checkbox } from '@km-design-system/svelte';

  let checked = $state(false);
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <Checkbox {checked} onCheckedChange={(v) => (checked = v)}>
    Setuju syarat &amp; ketentuan
  </Checkbox>
  <span data-testid="checkbox-status" class="kd:text-sm kd:text-foreground-muted">
    Status: {checked ? 'Tercentang' : 'Belum dicentang'}
  </span>
</div>

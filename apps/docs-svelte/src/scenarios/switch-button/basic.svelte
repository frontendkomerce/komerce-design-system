<script lang="ts">
  import { SwitchButton } from '@km-design-system/svelte';

  let enabled = $state(false);
</script>

<div class="kd:flex kd:items-center kd:gap-4">
  <SwitchButton checked={enabled} onCheckedChange={(v) => (enabled = v)}>
    Aktifkan notifikasi pesanan
  </SwitchButton>
  <span data-testid="switch-status" class="kd:text-sm kd:text-foreground-muted">
    {enabled ? 'Aktif' : 'Nonaktif'}
  </span>
</div>

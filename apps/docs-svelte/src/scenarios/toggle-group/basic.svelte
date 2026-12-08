<script lang="ts">
  import { Toggle, ToggleGroup } from '@km-design-system/svelte';

  const options = ['Harian', 'Mingguan', 'Bulanan'];
  let period = $state('Harian');
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <ToggleGroup ariaLabel="Rentang laporan">
    {#each options as opt (opt)}
      <Toggle pressed={period === opt} onPressedChange={() => (period = opt)}>
        {opt}
      </Toggle>
    {/each}
  </ToggleGroup>
  <span data-testid="toggle-group-value" class="kd:text-sm kd:text-foreground-muted">
    Periode: {period}
  </span>
</div>

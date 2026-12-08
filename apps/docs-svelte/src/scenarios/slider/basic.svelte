<script lang="ts">
  import { Slider } from '@km-design-system/svelte';

  let value = $state(50);
</script>

<div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
  <Slider
    label="Batas Berat Maksimal (kg)"
    min={0}
    max={100}
    step={5}
    {value}
    showLabel
    showValue
    onValueChange={(v) => (value = v)}
  />
  <span data-testid="slider-value" class="kd:text-sm kd:text-foreground-muted">
    Nilai: {value} kg
  </span>
</div>

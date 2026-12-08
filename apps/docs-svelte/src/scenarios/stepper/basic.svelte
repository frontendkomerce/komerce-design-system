<script lang="ts">
  import { Stepper, StepperItem } from '@km-design-system/svelte';

  const steps = ['Data Pengirim', 'Alamat Tujuan', 'Konfirmasi'];
  let active = $state(1);
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <Stepper orientation="horizontal" ariaLabel="Langkah kirim paket">
    {#each steps as label, idx (label)}
      <StepperItem
        index={idx + 1}
        status={idx < active ? 'completed' : idx === active ? 'active' : 'upcoming'}
        isLast={idx === steps.length - 1}
        onClick={() => (active = idx)}
      >
        {label}
      </StepperItem>
    {/each}
  </Stepper>
  <span data-testid="stepper-active" class="kd:text-sm kd:text-foreground-muted">
    Langkah aktif: {steps[active]}
  </span>
</div>

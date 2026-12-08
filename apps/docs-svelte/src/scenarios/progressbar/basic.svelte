<script lang="ts">
  import { Button, Progressbar } from '@km-design-system/svelte';

  let value = $state(40);
</script>

<div class="kd:flex kd:max-w-md kd:flex-col kd:gap-4">
  <Progressbar {value} label="Proses unggah produk" showLabel showPercentage />
  <div class="kd:flex kd:items-center kd:gap-2">
    <Button variant="outline" size="small" onClick={() => (value = Math.max(0, value - 20))}>
      -20%
    </Button>
    <Button variant="primary" size="small" onClick={() => (value = Math.min(100, value + 20))}>
      +20%
    </Button>
  </div>
</div>

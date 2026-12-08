<script lang="ts">
  import { Spinner } from '@km-design-system/svelte';
</script>

<div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
  <Spinner size="12" ariaLabel="Ukuran 12" />
  <Spinner size="16" variant="success" ariaLabel="Ukuran 16" />
  <Spinner size="24" variant="warning" track ariaLabel="Ukuran 24" />
  <Spinner size="32" variant="destructive" track ariaLabel="Ukuran 32" />
</div>

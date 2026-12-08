<script lang="ts">
  import { Toggle } from '@km-design-system/svelte';
</script>

<div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
  <Toggle size="small">Small</Toggle>
  <Toggle size="medium" pressed>Medium</Toggle>
  <Toggle size="large">Large</Toggle>
  <Toggle disabled>Nonaktif</Toggle>
</div>

<script lang="ts">
  import { SwitchButton } from '@km-design-system/svelte';
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-6">
    <SwitchButton size="small" checked>Small</SwitchButton>
    <SwitchButton size="medium" checked>Medium</SwitchButton>
    <SwitchButton size="large" checked>Large</SwitchButton>
  </div>
  <SwitchButton labelPosition="left" checked>Label di kiri</SwitchButton>
  <SwitchButton disabled>Fitur nonaktif</SwitchButton>
</div>

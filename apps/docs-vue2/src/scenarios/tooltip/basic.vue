<script>
import { Button, Tooltip } from '@km-design-system/vue2';

export default {
  name: 'Vue2TooltipBasicScenario',
  components: { Button, Tooltip },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4 kd:py-4">
    <Tooltip text="Salin nomor resi ke clipboard" position="top">
      <Button variant="outline">Arahkan kursor atau fokus</Button>
    </Tooltip>
  </div>
</template>

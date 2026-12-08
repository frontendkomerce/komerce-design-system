<script>
import { Button, Tooltip } from '@km-design-system/vue2';

export default {
  name: 'Vue2TooltipClickScenario',
  components: { Button, Tooltip },
};
</script>

<template>
  <div class="kd:flex kd:items-center kd:gap-4 kd:py-4">
    <Tooltip text="Klik di luar area atau tekan Escape untuk menutup" trigger="click" position="top">
      <Button variant="outline">Buka Tooltip (Klik)</Button>
    </Tooltip>
  </div>
</template>

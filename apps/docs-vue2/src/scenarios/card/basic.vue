<script>
import { Button, Card, CardFooter, CardHeader } from '@km-design-system/vue2';

export default {
  name: 'Vue2CardBasicScenario',
  components: { Button, Card, CardFooter, CardHeader },
};
</script>

<template>
  <Card class-name="kd:max-w-sm">
    <CardHeader title="Ringkasan Gudang" subtitle="Status pengiriman hari ini" />
    <div class="kd:px-6 kd:py-3 kd:text-sm kd:text-foreground-muted">
      128 paket siap dijemput oleh kurir reguler sebelum pukul 17.00 WIB.
    </div>
    <CardFooter>
      <Button variant="primary" size="small">Lihat Detail</Button>
    </CardFooter>
  </Card>
</template>

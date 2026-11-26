<script>
import { List, ListItem, Badge } from '@komerce-design/vue2';

export default {
  name: 'Vue2ListItemCustomScenario',
  components: { List, ListItem, Badge },
};
</script>

<template>
  <div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
    <List gap="md">
      <ListItem size="md" marker="🚀">
        Instant Courier — pengiriman instan dalam kota maksimal 3 jam sampai
      </ListItem>
      <ListItem size="md" marker="📦">
        Reguler Express — estimasi tiba 1–2 hari kerja ke seluruh kota utama
      </ListItem>
      <ListItem size="md">
        <template #marker>
          <Badge variant="success">NEW</Badge>
        </template>
        Same-Day Hub — penjemputan terjadwal langsung dari gudang mitra
      </ListItem>
    </List>
  </div>
</template>

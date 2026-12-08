<script>
import {
  List,
  ListItem,
  ListItemContent,
  ListItemTitle,
  ListItemDescription,
  ListItemTrailing,
  Badge,
} from '@km-design-system/vue2';

export default {
  name: 'Vue2ListItemCustomScenario',
  components: {
    List,
    ListItem,
    ListItemContent,
    ListItemTitle,
    ListItemDescription,
    ListItemTrailing,
    Badge,
  },
};
</script>

<template>
  <div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
    <List gap="md" :divided="true">
      <ListItem size="md" marker="🚀">
        <ListItemContent>
          <ListItemTitle>Instant Courier</ListItemTitle>
          <ListItemDescription>Pengiriman instan dalam kota maksimal 3 jam sampai</ListItemDescription>
        </ListItemContent>
        <ListItemTrailing>
          <span>Rp 18.000</span>
          <Badge variant="success">Tercepat</Badge>
        </ListItemTrailing>
      </ListItem>
      <ListItem size="md" marker="📦">
        <ListItemContent>
          <ListItemTitle>Reguler Express</ListItemTitle>
          <ListItemDescription>Estimasi tiba 1–2 hari kerja ke seluruh kota utama</ListItemDescription>
        </ListItemContent>
        <ListItemTrailing>
          <span>Rp 11.000</span>
          <Badge variant="primary">Populer</Badge>
        </ListItemTrailing>
      </ListItem>
      <ListItem size="md">
        <template #marker>
          <Badge variant="outline">NEW</Badge>
        </template>
        <ListItemContent>
          <ListItemTitle>Same-Day Hub</ListItemTitle>
          <ListItemDescription>Penjemputan terjadwal langsung dari gudang mitra</ListItemDescription>
        </ListItemContent>
        <ListItemTrailing>Rp 15.000</ListItemTrailing>
      </ListItem>
    </List>
  </div>
</template>

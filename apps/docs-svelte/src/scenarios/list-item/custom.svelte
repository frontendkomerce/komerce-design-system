<script lang="ts">
  import { List, ListItem, Badge } from '@komerce-design/svelte';

  let selected = $state(0);
</script>

<div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
  <List gap="sm" divided={true}>
    <ListItem
      size="md"
      marker="🚀"
      description="Pengiriman instan dalam kota maksimal 3 jam sampai"
      value="Rp 18.000"
      selected={selected === 0}
      onClick={() => (selected = 0)}
    >
      Instant Courier
      <Badge slot="trailing" variant="success">Tercepat</Badge>
    </ListItem>
    <ListItem
      size="md"
      marker="📦"
      description="Estimasi tiba 1–2 hari kerja ke seluruh kota utama"
      value="Rp 11.000"
      selected={selected === 1}
      onClick={() => (selected = 1)}
    >
      Reguler Express
      <Badge slot="trailing" variant="primary">Populer</Badge>
    </ListItem>
    <ListItem
      size="md"
      marker="🚛"
      description="Khusus paket berat di atas 10 kg dengan tarif hemat"
      value="Rp 35.000"
      selected={selected === 2}
      onClick={() => (selected = 2)}
    >
      Trucking Cargo
      <Badge slot="trailing" variant="outline">Kargo</Badge>
    </ListItem>
  </List>
</div>

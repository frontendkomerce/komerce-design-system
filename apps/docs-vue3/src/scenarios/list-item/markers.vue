<script setup>
import { ref, computed } from 'vue';
import { List, ListItem, Button } from '@komerce-design/vue3';

const modes = [
  { id: 'decimal', label: '1, 2, 3 (Decimal)', ordered: true },
  { id: 'disc', label: 'Disc (•)', ordered: false },
  { id: 'lower-alpha', label: 'a, b, c (Alpha)', ordered: true },
  { id: 'lower-roman', label: 'i, ii, iii (Roman)', ordered: true },
  { id: 'circle', label: 'Circle (◦)', ordered: false },
  { id: 'square', label: 'Square (▪)', ordered: false },
  { id: 'dash', label: 'Dash (–)', ordered: false },
  { id: 'check', label: 'Check (✓)', ordered: false },
];

const mode = ref('decimal');
const isOrdered = computed(() => {
  const found = modes.find((m) => m.id === mode.value);
  return found ? found.ordered : false;
});
</script>

<template>
  <div data-testid="scenario-list-item-markers" class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
      <Button
        v-for="m in modes"
        :key="m.id"
        size="mini"
        :variant="mode === m.id ? 'primary' : 'outline'"
        @click="mode = m.id"
      >
        {{ m.label }}
      </Button>
    </div>
    <List :ordered="isOrdered" gap="sm">
      <ListItem
        size="md"
        :marker-type="mode"
        :index="1"
        :dot-tone="mode === 'check' ? 'success' : 'series-1'"
        value="Step 1"
      >
        Verifikasi alamat penjemputan paket
      </ListItem>
      <ListItem
        size="md"
        :marker-type="mode"
        :index="2"
        :dot-tone="mode === 'check' ? 'success' : 'series-1'"
        value="Step 2"
      >
        Pilih layanan ekspedisi &amp; cetak resi
      </ListItem>
      <ListItem
        size="md"
        :marker-type="mode"
        :index="3"
        :dot-tone="mode === 'check' ? 'success' : 'series-1'"
        value="Step 3"
      >
        Serahkan paket ke kurir pickup
      </ListItem>
    </List>
  </div>
</template>

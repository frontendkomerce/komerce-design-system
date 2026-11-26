<script lang="ts">
  import { List, ListItem, Button, type ListMarkerType } from '@komerce-design/svelte';

  const modes: Array<{ id: ListMarkerType; label: string; ordered: boolean }> = [
    { id: 'decimal', label: '1, 2, 3 (Decimal)', ordered: true },
    { id: 'disc', label: 'Disc (•)', ordered: false },
    { id: 'lower-alpha', label: 'a, b, c (Alpha)', ordered: true },
    { id: 'lower-roman', label: 'i, ii, iii (Roman)', ordered: true },
    { id: 'circle', label: 'Circle (◦)', ordered: false },
    { id: 'square', label: 'Square (▪)', ordered: false },
    { id: 'dash', label: 'Dash (–)', ordered: false },
    { id: 'check', label: 'Check (✓)', ordered: false },
  ];

  let mode = $state<ListMarkerType>('decimal');
  let isOrdered = $derived(modes.find((m) => m.id === mode)?.ordered ?? false);
</script>

<div data-testid="scenario-list-item-markers" class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
    {#each modes as m (m.id)}
      <Button
        size="mini"
        variant={mode === m.id ? 'primary' : 'outline'}
        onClick={() => (mode = m.id)}
      >
        {m.label}
      </Button>
    {/each}
  </div>
  <List ordered={isOrdered} gap="sm">
    <ListItem
      size="md"
      markerType={mode}
      index={1}
      dotTone={mode === 'check' ? 'success' : 'series-1'}
      value="Step 1"
    >
      Verifikasi alamat penjemputan paket
    </ListItem>
    <ListItem
      size="md"
      markerType={mode}
      index={2}
      dotTone={mode === 'check' ? 'success' : 'series-1'}
      value="Step 2"
    >
      Pilih layanan ekspedisi &amp; cetak resi
    </ListItem>
    <ListItem
      size="md"
      markerType={mode}
      index={3}
      dotTone={mode === 'check' ? 'success' : 'series-1'}
      value="Step 3"
    >
      Serahkan paket ke kurir pickup
    </ListItem>
  </List>
</div>

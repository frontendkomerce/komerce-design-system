<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import {
  createTableController,
  Badge,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableVirtualSpacer,
} from '@komerce-design/vue3';

function createBatch(start, count) {
  return Array.from({ length: count }, (_, i) => {
    const idx = start + i + 1;
    return {
      id: `AWB-${1000 + idx}`,
      merchant: `Merchant #${idx}`,
      courier: idx % 2 === 0 ? 'JNE Reguler' : 'SiCepat BEST',
      amountText: `Rp ${(idx * 25000).toLocaleString('id-ID')}`,
    };
  });
}

const table = createTableController({
  rows: createBatch(0, 60),
  getRowId: (r) => r.id,
  virtual: { enabled: true, itemHeight: 44, containerHeight: 220, overscan: 2 },
  infinite: {
    enabled: true,
    hasMore: true,
    threshold: 48,
    onLoadMore: () => {
      const cur = table.getState().allRows.length;
      if (cur >= 120) {
        table.setHasMore(false);
        return;
      }
      table.appendRows(createBatch(cur, 30), { hasMore: cur + 30 < 120 });
    },
  },
});

const snap = ref(table.getState());
let unsub;
onMounted(() => {
  unsub = table.subscribe(() => {
    snap.value = table.getState();
  });
});
onBeforeUnmount(() => unsub && unsub());
</script>

<template>
  <div data-testid="scenario-table-virtual" class="kd:flex kd:flex-col kd:gap-2">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
      <div class="kd:flex kd:items-center kd:gap-2">
        <Badge variant="primary">DOM Aktif: {{ snap.virtualRows.length }} baris</Badge>
        <span data-testid="table-virtual-total" class="kd:text-xs kd:text-foreground-muted">
          Dataset: {{ snap.allRows.length }} baris (Window #{{ snap.virtualWindow.startIndex + 1 }}–#{{ snap.virtualWindow.endIndex }})
        </span>
      </div>
      <Button v-if="snap.hasMore" size="mini" variant="outline" @click="() => table.triggerLoadMore()">
        + Muat 30 Baris Lagi
      </Button>
    </div>

    <Table
      caption="Virtual & infinite scroll manifest"
      :striped="true"
      :compact="true"
      :aria-row-count="snap.visibleRows.length"
      v-bind="table.bindVirtualScroll()"
      @reach-end="() => table.triggerLoadMore()"
    >
      <TableHeader :sticky="true">
        <TableHeaderRow>
          <TableHeaderCell>Resi AWB</TableHeaderCell>
          <TableHeaderCell>Merchant</TableHeaderCell>
          <TableHeaderCell>Ekspedisi</TableHeaderCell>
          <TableHeaderCell align="right">Nilai COD</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <TableVirtualSpacer :col-span="4" :height="snap.virtualWindow.paddingTop" />
        <TableBodyRow v-for="(row, idx) in snap.virtualRows" :key="row.id" :aria-row-index="snap.virtualWindow.startIndex + idx + 1">
          <TableBodyCell class-name="kd:font-mono kd:text-xs">{{ row.id }}</TableBodyCell>
          <TableBodyCell>{{ row.merchant }}</TableBodyCell>
          <TableBodyCell>{{ row.courier }}</TableBodyCell>
          <TableBodyCell align="right">{{ row.amountText }}</TableBodyCell>
        </TableBodyRow>
        <TableVirtualSpacer :col-span="4" :height="snap.virtualWindow.paddingBottom" />
      </TableBody>
    </Table>
  </div>
</template>

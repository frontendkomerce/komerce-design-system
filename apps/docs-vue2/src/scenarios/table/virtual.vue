<script>
import {
  createTableController,
  useTable,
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
} from '@komerce-design/vue2';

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

export default {
  name: 'Vue2TableVirtualScenario',
  components: {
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
  },
  data() {
    const ctrl = createTableController({
      rows: createBatch(0, 60),
      getRowId: (r) => r.id,
      virtual: { enabled: true, itemHeight: 33, containerHeight: 220, overscan: 2 },
      infinite: {
        enabled: true,
        hasMore: true,
        threshold: 48,
        onLoadMore: () => {
          const cur = ctrl.getState().allRows.length;
          if (cur >= 120) {
            ctrl.setHasMore(false);
            return;
          }
          ctrl.appendRows(createBatch(cur, 30), { hasMore: cur + 30 < 120 });
        },
      },
    });
    const table = useTable(ctrl);
    return { table };
  },
  beforeDestroy() {
    this.table.dispose();
  },
};
</script>

<template>
  <div data-testid="scenario-table-virtual" class="kd:flex kd:flex-col kd:gap-2">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
      <div class="kd:flex kd:items-center kd:gap-2">
        <Badge variant="primary">DOM Aktif: {{ table.state.virtualRows.length }} baris</Badge>
        <span data-testid="table-virtual-total" class="kd:text-xs kd:text-foreground-muted">
          Dataset: {{ table.state.allRows.length }} baris (Window #{{ table.state.virtualWindow.startIndex + 1 }}–#{{ table.state.virtualWindow.endIndex }})
        </span>
      </div>
      <Button v-if="table.state.hasMore" size="mini" variant="outline" :on-click="() => table.triggerLoadMore()">
        + Muat 30 Baris Lagi
      </Button>
    </div>

    <Table
      caption="Virtual & infinite scroll manifest"
      :striped="true"
      :compact="true"
      :aria-row-count="table.state.hasMore ? -1 : table.state.visibleRows.length"
      v-bind="table.bindVirtualScroll()"
      :on-reach-end="() => table.triggerLoadMore()"
    >
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell>Resi AWB</TableHeaderCell>
          <TableHeaderCell>Merchant</TableHeaderCell>
          <TableHeaderCell>Ekspedisi</TableHeaderCell>
          <TableHeaderCell align="right">Nilai COD</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <TableVirtualSpacer :col-span="4" :height="table.state.virtualWindow.paddingTop" />
        <TableBodyRow v-for="(row, idx) in table.state.virtualRows" :key="row.id" :aria-row-index="table.state.virtualWindow.startIndex + idx + 1">
          <TableBodyCell class-name="kd:font-mono kd:text-xs">{{ row.id }}</TableBodyCell>
          <TableBodyCell>{{ row.merchant }}</TableBodyCell>
          <TableBodyCell>{{ row.courier }}</TableBodyCell>
          <TableBodyCell align="right">{{ row.amountText }}</TableBodyCell>
        </TableBodyRow>
        <TableVirtualSpacer :col-span="4" :height="table.state.virtualWindow.paddingBottom" />
      </TableBody>
    </Table>
  </div>
</template>

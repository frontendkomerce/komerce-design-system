<script>
import {
  createTableController,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableExpandCell,
  TableExpandableRow,
  TableCellValue,
  Badge,
} from '@komerce-design/vue2';

const BUNDLES = [
  { id: 'BND-01', customer: 'Budi Santoso', courier: 'JNE Reguler', amount: 'Rp 1.450.000', detail: '2x Sepatu Lari Pro + 1x Kaos Kaki Olahraga (Resi: JNE-882910)' },
  { id: 'BND-02', customer: 'Sari Wulandari', courier: 'SiCepat BEST', amount: 'Rp 850.000', detail: '1x Jaket Windbreaker Outdoor + 1x Topi Rimba (Resi: SCP-991023)' },
];

export default {
  name: 'Vue2TableCollapsibleScenario',
  components: {
    Table,
    TableHeader,
    TableBody,
    TableHeaderRow,
    TableHeaderCell,
    TableBodyRow,
    TableBodyCell,
    TableExpandCell,
    TableExpandableRow,
    TableCellValue,
    Badge,
  },
  data() {
    const table = createTableController({
      rows: BUNDLES,
      getRowId: (r) => r.id,
      initialExpandedIds: ['BND-01'],
    });
    return { table, snap: table.getState() };
  },
  mounted() {
    this.unsub = this.table.subscribe(() => {
      this.snap = this.table.getState();
    });
  },
  beforeDestroy() {
    if (this.unsub) this.unsub();
  },
};
</script>

<template>
  <div data-testid="scenario-table-collapsible" class="kd:flex kd:flex-col kd:gap-2">
    <Table caption="Tabel pesanan dengan baris detail collapsible">
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell class-name="kd:w-11"><span class="kd:sr-only">Detail</span></TableHeaderCell>
          <TableHeaderCell>ID Paket</TableHeaderCell>
          <TableHeaderCell>Pelanggan</TableHeaderCell>
          <TableHeaderCell>Ekspedisi</TableHeaderCell>
          <TableHeaderCell align="right">Total</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <template v-for="row in snap.visibleRows">
          <TableBodyRow :key="row.id" v-bind="table.bindRow(row.id)">
            <TableExpandCell v-bind="table.bindExpandTrigger(row.id)" />
            <TableBodyCell class-name="kd:font-medium">{{ row.id }}</TableBodyCell>
            <TableBodyCell><TableCellValue>{{ row.customer }}</TableCellValue></TableBodyCell>
            <TableBodyCell><Badge variant="secondary">{{ row.courier }}</Badge></TableBodyCell>
            <TableBodyCell align="right"><TableCellValue align="right">{{ row.amount }}</TableCellValue></TableBodyCell>
          </TableBodyRow>
          <TableExpandableRow :key="row.id + '-detail'" v-bind="table.bindExpandableRow(row.id, 5)">
            <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
              <span><strong>Rincian {{ row.id }}:</strong> {{ row.detail }}</span>
              <Badge variant="primary">Collapsible Detail</Badge>
            </div>
          </TableExpandableRow>
        </template>
      </TableBody>
    </Table>
  </div>
</template>

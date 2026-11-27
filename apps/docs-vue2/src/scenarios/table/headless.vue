<script>
import {
  useTable,
  Badge,
  Button,
  InputText,
  Pagination,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableCheckboxHeaderCell,
  TableNoHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableCheckboxBodyCell,
  TableNoBodyCell,
  TableCellValue,
  TableEmpty,
  TableLoading,
} from '@komerce-design/vue2';

const ORDERS = [
  { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badge: 'success', amount: 450000, amountText: 'Rp 450.000' },
  { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komship.id', status: 'Diproses', badge: 'warning', amount: 280000, amountText: 'Rp 280.000' },
  { id: 'ORD-03', customer: 'Andi Wijaya', email: 'andi@kompack.id', status: 'Selesai', badge: 'success', amount: 1250000, amountText: 'Rp 1.250.000' },
  { id: 'ORD-04', customer: 'Dewi Lestari', email: 'dewi@komtim.id', status: 'Dikirim', badge: 'info', amount: 640000, amountText: 'Rp 640.000' },
  { id: 'ORD-05', customer: 'Rizky Pratama', email: 'rizky@komads.id', status: 'Selesai', badge: 'success', amount: 890000, amountText: 'Rp 890.000' },
];

export default {
  name: 'Vue2TableHeadlessScenario',
  components: {
    Badge,
    Button,
    InputText,
    Pagination,
    Table,
    TableHeader,
    TableBody,
    TableHeaderRow,
    TableHeaderCell,
    TableCheckboxHeaderCell,
    TableNoHeaderCell,
    TableBodyRow,
    TableBodyCell,
    TableCheckboxBodyCell,
    TableNoBodyCell,
    TableCellValue,
    TableEmpty,
    TableLoading,
  },
  data() {
    const table = useTable({
      rows: ORDERS,
      getRowId: (r) => r.id,
      searchKeys: ['id', 'customer', 'email', 'status'],
      initialPageSize: 3,
      initialSelectedIds: ['ORD-01'],
    });
    return { table, isLoading: false };
  },
  beforeDestroy() {
    this.table.dispose();
  },
};
</script>

<template>
  <div data-testid="scenario-table-headless" class="kd:flex kd:flex-col kd:gap-3">
    <div class="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
      <div class="kd:w-64">
        <InputText label="Cari Pesanan" placeholder="Ketik nama, ID, atau status..." :show-hint="false" v-bind="table.bindSearch()" />
      </div>
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <template v-if="table.state.selectedIds.length > 0">
          <Badge variant="primary">{{ table.state.selectedIds.length }} dipilih</Badge>
          <Button size="mini" variant="outline" :on-click="() => table.clearSelection()">
            Reset Pilihan
          </Button>
        </template>
        <Button size="mini" variant="outline" :on-click="() => (isLoading = !isLoading)">
          {{ isLoading ? 'Selesai Loading' : 'Simulasi Loading' }}
        </Button>
        <Button size="mini" variant="outline" :on-click="() => table.setQuery('TIDAK-ADA-999')">
          Simulasi Kosong
        </Button>
        <span data-testid="table-headless-summary" class="kd:text-xs kd:text-foreground-muted">
          Terpilih: {{ table.state.selectedIds.length }} · Halaman {{ table.state.currentPage }}/{{ table.state.totalPages }} ({{ table.state.totalItems }} data)
        </span>
      </div>
    </div>

    <Table caption="Tabel pesanan dengan useTable">
      <TableHeader>
        <TableHeaderRow>
          <TableCheckboxHeaderCell v-bind="table.bindHeaderCheckbox()" />
          <TableNoHeaderCell>No</TableNoHeaderCell>
          <TableHeaderCell v-bind="table.bindHeaderSort('customer')">Pelanggan</TableHeaderCell>
          <TableHeaderCell v-bind="table.bindHeaderSort('status')">Status</TableHeaderCell>
          <TableHeaderCell align="right" v-bind="table.bindHeaderSort('amount')">Total</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <TableLoading v-if="isLoading" :col-span="5" label="Memuat data pesanan..." />
        <template v-else-if="!table.state.isEmpty">
          <TableBodyRow v-for="(row, idx) in table.state.visibleRows" :key="row.id" v-bind="table.bindRow(row.id)">
            <TableCheckboxBodyCell v-bind="table.bindRowCheckbox(row.id)" />
            <TableNoBodyCell :no="(table.state.currentPage - 1) * table.state.pageSize + idx + 1" />
            <TableBodyCell><TableCellValue layout="stacked" :secondary-text="`${row.id} · ${row.email}`">{{ row.customer }}</TableCellValue></TableBodyCell>
            <TableBodyCell><TableCellValue :status="row.badge">{{ row.status }}</TableCellValue></TableBodyCell>
            <TableBodyCell align="right"><TableCellValue align="right">{{ row.amountText }}</TableCellValue></TableBodyCell>
          </TableBodyRow>
        </template>
        <TableEmpty v-else :col-span="5" title="Pesanan tidak ditemukan" description="Coba kata kunci pencarian lain." :show-c-t-a="true" cta-label="Reset Pencarian" :on-cta-click="() => table.reset()" />
      </TableBody>
    </Table>

    <div class="kd:flex kd:items-center kd:justify-end">
      <Pagination v-bind="table.bindPagination()" />
    </div>
  </div>
</template>

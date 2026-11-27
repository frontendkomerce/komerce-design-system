<script>
import {
  Table,
  TableBodyCell,
  TableBodyRow,
  TableCellValue,
  TableCheckboxBodyCell,
  TableCheckboxHeaderCell,
  TableHeaderCell,
  TableHeaderRow,
  TableNoBodyCell,
  TableNoHeaderCell,
} from '@komerce-design/vue2';

export default {
  name: 'Vue2TableBasicScenario',
  components: {
    Table,
    TableBodyCell,
    TableBodyRow,
    TableCellValue,
    TableCheckboxBodyCell,
    TableCheckboxHeaderCell,
    TableHeaderCell,
    TableHeaderRow,
    TableNoBodyCell,
    TableNoHeaderCell,
  },
  data() {
    return {
      selectedIds: ['ORD-02'],
      sortDir: 'none',
      orders: [
        { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badgeStatus: 'success', amountText: 'Rp 450.000' },
        { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komerce.id', status: 'Diproses', badgeStatus: 'warning', amountText: 'Rp 280.000' },
      ],
    };
  },
  computed: {
    all() {
      return this.selectedIds.length === this.orders.length;
    },
    some() {
      return this.selectedIds.length > 0 && !this.all;
    },
    sortedOrders() {
      if (this.sortDir === 'none') return this.orders;
      return [...this.orders].sort((a, b) =>
        this.sortDir === 'asc' ? a.customer.localeCompare(b.customer) : b.customer.localeCompare(a.customer)
      );
    },
  },
  methods: {
    toggleAll(v) {
      this.selectedIds = v ? this.orders.map((o) => o.id) : [];
    },
    toggleRow(id, v) {
      this.selectedIds = v ? [...this.selectedIds.filter((x) => x !== id), id] : this.selectedIds.filter((x) => x !== id);
    },
    cycleSort() {
      this.sortDir = this.sortDir === 'none' ? 'asc' : this.sortDir === 'asc' ? 'desc' : 'none';
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-2">
    <Table caption="Daftar pesanan pelanggan">
      <thead>
        <TableHeaderRow>
          <TableCheckboxHeaderCell :checked="all" :indeterminate="some" :on-checked-change="toggleAll" />
          <TableNoHeaderCell />
          <TableHeaderCell :sortable="true" :sort-direction="sortDir" :on-sort="cycleSort">
            Pelanggan
          </TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell align="right">Total</TableHeaderCell>
        </TableHeaderRow>
      </thead>
      <tbody>
        <TableBodyRow v-for="(row, idx) in sortedOrders" :key="row.id" :selected="selectedIds.includes(row.id)">
          <TableCheckboxBodyCell :checked="selectedIds.includes(row.id)" :on-checked-change="(v) => toggleRow(row.id, v)" />
          <TableNoBodyCell :no="idx + 1" />
          <TableBodyCell><TableCellValue layout="stacked" :secondary-text="row.email">{{ row.customer }}</TableCellValue></TableBodyCell>
          <TableBodyCell><TableCellValue :status="row.badgeStatus">{{ row.status }}</TableCellValue></TableBodyCell>
          <TableBodyCell align="right"><TableCellValue align="right">{{ row.amountText }}</TableCellValue></TableBodyCell>
        </TableBodyRow>
      </tbody>
    </Table>
    <span data-testid="table-sort-state" class="kd:text-xs kd:text-foreground-muted">
      Urutan: {{ sortDir }}
    </span>
  </div>
</template>

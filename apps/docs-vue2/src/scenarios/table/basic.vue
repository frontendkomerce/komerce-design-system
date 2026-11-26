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
    return { row1: false, row2: true, sortDir: 'none' };
  },
  computed: {
    all() {
      return this.row1 && this.row2;
    },
    some() {
      return (this.row1 || this.row2) && !this.all;
    },
  },
  methods: {
    toggleAll(v) {
      this.row1 = v;
      this.row2 = v;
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
        <TableBodyRow :selected="row1">
          <TableCheckboxBodyCell :checked="row1" :on-checked-change="(v) => (row1 = v)" />
          <TableNoBodyCell :no="1" />
          <TableBodyCell><TableCellValue layout="stacked" secondary-text="budi@komerce.id">Budi Santoso</TableCellValue></TableBodyCell>
          <TableBodyCell><TableCellValue status="success">Selesai</TableCellValue></TableBodyCell>
          <TableBodyCell align="right"><TableCellValue align="right">Rp 450.000</TableCellValue></TableBodyCell>
        </TableBodyRow>
        <TableBodyRow :selected="row2">
          <TableCheckboxBodyCell :checked="row2" :on-checked-change="(v) => (row2 = v)" />
          <TableNoBodyCell :no="2" />
          <TableBodyCell><TableCellValue layout="stacked" secondary-text="sari@komerce.id">Sari Wulandari</TableCellValue></TableBodyCell>
          <TableBodyCell><TableCellValue status="warning">Diproses</TableCellValue></TableBodyCell>
          <TableBodyCell align="right"><TableCellValue align="right">Rp 280.000</TableCellValue></TableBodyCell>
        </TableBodyRow>
      </tbody>
    </Table>
    <span data-testid="table-sort-state" class="kd:text-xs kd:text-foreground-muted">
      Urutan: {{ sortDir }}
    </span>
  </div>
</template>

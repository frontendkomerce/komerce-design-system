<script setup>
import { computed, ref } from 'vue';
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
} from '@komerce-design/vue3';

const row1 = ref(false);
const row2 = ref(true);
const sortDir = ref('none');
const all = computed(() => row1.value && row2.value);
const some = computed(() => (row1.value || row2.value) && !all.value);

function toggleAll(v) {
  row1.value = v;
  row2.value = v;
}

function cycleSort() {
  sortDir.value = sortDir.value === 'none' ? 'asc' : sortDir.value === 'asc' ? 'desc' : 'none';
}
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-2">
    <Table caption="Daftar pesanan pelanggan">
      <thead>
        <TableHeaderRow>
          <TableCheckboxHeaderCell :checked="all" :indeterminate="some" @checked-change="toggleAll" />
          <TableNoHeaderCell />
          <TableHeaderCell :sortable="true" :sort-direction="sortDir" @sort="cycleSort">
            Pelanggan
          </TableHeaderCell>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell align="right">Total</TableHeaderCell>
        </TableHeaderRow>
      </thead>
      <tbody>
        <TableBodyRow :selected="row1">
          <TableCheckboxBodyCell :checked="row1" @checked-change="(v) => (row1 = v)" />
          <TableNoBodyCell :no="1" />
          <TableBodyCell><TableCellValue layout="stacked" secondary-text="budi@komerce.id">Budi Santoso</TableCellValue></TableBodyCell>
          <TableBodyCell><TableCellValue status="success">Selesai</TableCellValue></TableBodyCell>
          <TableBodyCell align="right"><TableCellValue align="right">Rp 450.000</TableCellValue></TableBodyCell>
        </TableBodyRow>
        <TableBodyRow :selected="row2">
          <TableCheckboxBodyCell :checked="row2" @checked-change="(v) => (row2 = v)" />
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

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
} from '@km-design-system/vue3';

const orders = [
  { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badgeStatus: 'success', amountText: 'Rp 450.000' },
  { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komerce.id', status: 'Diproses', badgeStatus: 'warning', amountText: 'Rp 280.000' },
];

const selectedIds = ref(['ORD-02']);
const sortDir = ref('none');
const all = computed(() => selectedIds.value.length === orders.length);
const some = computed(() => selectedIds.value.length > 0 && !all.value);
const sortedOrders = computed(() =>
  sortDir.value === 'none'
    ? orders
    : [...orders].sort((a, b) => (sortDir.value === 'asc' ? a.customer.localeCompare(b.customer) : b.customer.localeCompare(a.customer)))
);

function toggleAll(v) {
  selectedIds.value = v ? orders.map((o) => o.id) : [];
}

function toggleRow(id, v) {
  selectedIds.value = v ? [...selectedIds.value.filter((x) => x !== id), id] : selectedIds.value.filter((x) => x !== id);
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
        <TableBodyRow v-for="(row, idx) in sortedOrders" :key="row.id" :selected="selectedIds.includes(row.id)">
          <TableCheckboxBodyCell :checked="selectedIds.includes(row.id)" @checked-change="(v) => toggleRow(row.id, v)" />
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

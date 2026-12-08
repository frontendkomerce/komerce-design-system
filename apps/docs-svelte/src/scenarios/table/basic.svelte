<script lang="ts">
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
  } from '@km-design-system/svelte';

  const orders = [
    { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badgeStatus: 'success' as const, amountText: 'Rp 450.000' },
    { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komerce.id', status: 'Diproses', badgeStatus: 'warning' as const, amountText: 'Rp 280.000' },
  ];

  let selectedIds = $state<string[]>(['ORD-02']);
  let sortDir = $state<'none' | 'asc' | 'desc'>('none');
  let all = $derived(selectedIds.length === orders.length);
  let some = $derived(selectedIds.length > 0 && !all);
  let sortedOrders = $derived(
    sortDir === 'none'
      ? orders
      : [...orders].sort((a, b) => (sortDir === 'asc' ? a.customer.localeCompare(b.customer) : b.customer.localeCompare(a.customer)))
  );

  function toggleAll(v: boolean) {
    selectedIds = v ? orders.map((o) => o.id) : [];
  }

  function toggleRow(id: string, v: boolean) {
    selectedIds = v ? [...selectedIds.filter((x) => x !== id), id] : selectedIds.filter((x) => x !== id);
  }

  function cycleSort() {
    sortDir = sortDir === 'none' ? 'asc' : sortDir === 'asc' ? 'desc' : 'none';
  }
</script>

<div class="kd:flex kd:flex-col kd:gap-2">
  <Table caption="Daftar pesanan pelanggan">
    <thead>
      <TableHeaderRow>
        <TableCheckboxHeaderCell checked={all} indeterminate={some} onCheckedChange={toggleAll} />
        <TableNoHeaderCell />
        <TableHeaderCell sortable sortDirection={sortDir} onSort={cycleSort}>
          Pelanggan
        </TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
        <TableHeaderCell align="right">Total</TableHeaderCell>
      </TableHeaderRow>
    </thead>
    <tbody>
      {#each sortedOrders as row, idx (row.id)}
        <TableBodyRow selected={selectedIds.includes(row.id)}>
          <TableCheckboxBodyCell checked={selectedIds.includes(row.id)} onCheckedChange={(v) => toggleRow(row.id, v)} />
          <TableNoBodyCell no={idx + 1} />
          <TableBodyCell><TableCellValue layout="stacked" secondaryText={row.email}>{row.customer}</TableCellValue></TableBodyCell>
          <TableBodyCell><TableCellValue status={row.badgeStatus}>{row.status}</TableCellValue></TableBodyCell>
          <TableBodyCell align="right"><TableCellValue align="right">{row.amountText}</TableCellValue></TableBodyCell>
        </TableBodyRow>
      {/each}
    </tbody>
  </Table>
  <span data-testid="table-sort-state" class="kd:text-xs kd:text-foreground-muted">
    Urutan: {sortDir}
  </span>
</div>

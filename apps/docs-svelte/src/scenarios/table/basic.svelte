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
  } from '@komerce-design/svelte';

  let row1 = $state(false);
  let row2 = $state(true);
  let sortDir = $state<'none' | 'asc' | 'desc'>('none');
  let all = $derived(row1 && row2);
  let some = $derived((row1 || row2) && !all);

  function toggleAll(v: boolean) {
    row1 = v;
    row2 = v;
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
      <TableBodyRow selected={row1}>
        <TableCheckboxBodyCell checked={row1} onCheckedChange={(v) => (row1 = v)} />
        <TableNoBodyCell no={1} />
        <TableBodyCell><TableCellValue layout="stacked" secondaryText="budi@komerce.id">Budi Santoso</TableCellValue></TableBodyCell>
        <TableBodyCell><TableCellValue status="success">Selesai</TableCellValue></TableBodyCell>
        <TableBodyCell align="right"><TableCellValue align="right">Rp 450.000</TableCellValue></TableBodyCell>
      </TableBodyRow>
      <TableBodyRow selected={row2}>
        <TableCheckboxBodyCell checked={row2} onCheckedChange={(v) => (row2 = v)} />
        <TableNoBodyCell no={2} />
        <TableBodyCell><TableCellValue layout="stacked" secondaryText="sari@komerce.id">Sari Wulandari</TableCellValue></TableBodyCell>
        <TableBodyCell><TableCellValue status="warning">Diproses</TableCellValue></TableBodyCell>
        <TableBodyCell align="right"><TableCellValue align="right">Rp 280.000</TableCellValue></TableBodyCell>
      </TableBodyRow>
    </tbody>
  </Table>
  <span data-testid="table-sort-state" class="kd:text-xs kd:text-foreground-muted">
    Urutan: {sortDir}
  </span>
</div>

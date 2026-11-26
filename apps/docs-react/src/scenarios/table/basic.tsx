import React, { useState } from 'react';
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
} from '@komerce-design/react';

export default function ReactTableBasicScenario() {
  const [selected, setSelected] = useState([false, true]);
  const [sortDir, setSortDir] = useState<'none' | 'asc' | 'desc'>('none');
  const all = selected.every(Boolean);
  const some = selected.some(Boolean) && !all;

  const cycleSort = () => setSortDir((d) => (d === 'none' ? 'asc' : d === 'asc' ? 'desc' : 'none'));

  return (
    <div className="kd:flex kd:flex-col kd:gap-2">
      <Table caption="Daftar pesanan pelanggan">
        <thead>
          <TableHeaderRow>
            <TableCheckboxHeaderCell
              checked={all}
              indeterminate={some}
              onCheckedChange={(v) => setSelected([v, v])}
            />
            <TableNoHeaderCell />
            <TableHeaderCell sortable sortDirection={sortDir} onSort={cycleSort}>
              Pelanggan
            </TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell align="right">Total</TableHeaderCell>
          </TableHeaderRow>
        </thead>
        <tbody>
          <TableBodyRow selected={selected[0]}>
            <TableCheckboxBodyCell checked={selected[0]} onCheckedChange={(v) => setSelected([v, selected[1]])} />
            <TableNoBodyCell no={1} />
            <TableBodyCell><TableCellValue layout="stacked" secondaryText="budi@komerce.id">Budi Santoso</TableCellValue></TableBodyCell>
            <TableBodyCell><TableCellValue status="success">Selesai</TableCellValue></TableBodyCell>
            <TableBodyCell align="right"><TableCellValue align="right">Rp 450.000</TableCellValue></TableBodyCell>
          </TableBodyRow>
          <TableBodyRow selected={selected[1]}>
            <TableCheckboxBodyCell checked={selected[1]} onCheckedChange={(v) => setSelected([selected[0], v])} />
            <TableNoBodyCell no={2} />
            <TableBodyCell><TableCellValue layout="stacked" secondaryText="sari@komerce.id">Sari Wulandari</TableCellValue></TableBodyCell>
            <TableBodyCell><TableCellValue status="warning">Diproses</TableCellValue></TableBodyCell>
            <TableBodyCell align="right"><TableCellValue align="right">Rp 280.000</TableCellValue></TableBodyCell>
          </TableBodyRow>
        </tbody>
      </Table>
      <span data-testid="table-sort-state" className="kd:text-xs kd:text-foreground-muted">
        Urutan: {sortDir}
      </span>
    </div>
  );
}

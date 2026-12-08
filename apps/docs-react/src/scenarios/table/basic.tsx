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
} from '@km-design-system/react';

const ORDERS = [
  { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badgeStatus: 'success' as const, amountText: 'Rp 450.000' },
  { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komerce.id', status: 'Diproses', badgeStatus: 'warning' as const, amountText: 'Rp 280.000' },
];

export default function ReactTableBasicScenario() {
  const [selectedIds, setSelectedIds] = useState<string[]>(['ORD-02']);
  const [sortDir, setSortDir] = useState<'none' | 'asc' | 'desc'>('none');
  const all = selectedIds.length === ORDERS.length;
  const some = selectedIds.length > 0 && !all;

  const sortedOrders = sortDir === 'none'
    ? ORDERS
    : [...ORDERS].sort((a, b) => (sortDir === 'asc' ? a.customer.localeCompare(b.customer) : b.customer.localeCompare(a.customer)));

  const cycleSort = () => setSortDir((d) => (d === 'none' ? 'asc' : d === 'asc' ? 'desc' : 'none'));
  const toggleRow = (id: string, checked: boolean) =>
    setSelectedIds((prev) => (checked ? [...prev.filter((x) => x !== id), id] : prev.filter((x) => x !== id)));

  return (
    <div className="kd:flex kd:flex-col kd:gap-2">
      <Table caption="Daftar pesanan pelanggan">
        <thead>
          <TableHeaderRow>
            <TableCheckboxHeaderCell
              checked={all}
              indeterminate={some}
              onCheckedChange={(v) => setSelectedIds(v ? ORDERS.map((o) => o.id) : [])}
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
          {sortedOrders.map((row, idx) => (
            <TableBodyRow key={row.id} selected={selectedIds.includes(row.id)}>
              <TableCheckboxBodyCell checked={selectedIds.includes(row.id)} onCheckedChange={(v) => toggleRow(row.id, v)} />
              <TableNoBodyCell no={idx + 1} />
              <TableBodyCell><TableCellValue layout="stacked" secondaryText={row.email}>{row.customer}</TableCellValue></TableBodyCell>
              <TableBodyCell><TableCellValue status={row.badgeStatus}>{row.status}</TableCellValue></TableBodyCell>
              <TableBodyCell align="right"><TableCellValue align="right">{row.amountText}</TableCellValue></TableBodyCell>
            </TableBodyRow>
          ))}
        </tbody>
      </Table>
      <span data-testid="table-sort-state" className="kd:text-xs kd:text-foreground-muted">
        Urutan: {sortDir}
      </span>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import {
  createTableController,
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
} from '@komerce-design/react';

const ORDERS = [
  { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badge: 'success' as const, amount: 450000, amountText: 'Rp 450.000' },
  { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komship.id', status: 'Diproses', badge: 'warning' as const, amount: 280000, amountText: 'Rp 280.000' },
  { id: 'ORD-03', customer: 'Andi Wijaya', email: 'andi@kompack.id', status: 'Selesai', badge: 'success' as const, amount: 1250000, amountText: 'Rp 1.250.000' },
  { id: 'ORD-04', customer: 'Dewi Lestari', email: 'dewi@komtim.id', status: 'Dikirim', badge: 'info' as const, amount: 640000, amountText: 'Rp 640.000' },
  { id: 'ORD-05', customer: 'Rizky Pratama', email: 'rizky@komads.id', status: 'Selesai', badge: 'success' as const, amount: 890000, amountText: 'Rp 890.000' },
];

export default function ReactTableHeadlessScenario() {
  const [table] = useState(() =>
    createTableController({
      rows: ORDERS,
      getRowId: (r) => r.id,
      searchKeys: ['id', 'customer', 'email', 'status'],
      initialPageSize: 3,
      initialSelectedIds: ['ORD-01'],
    })
  );
  const [snap, setSnap] = useState(() => table.getState());
  useEffect(() => table.subscribe(() => setSnap(table.getState())), [table]);

  return (
    <div data-testid="scenario-table-headless" className="kd:flex kd:flex-col kd:gap-3">
      <div className="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
        <div className="kd:w-64">
          <InputText label="Cari Pesanan" placeholder="Ketik nama, ID, atau status..." showHint={false} {...table.bindSearch()} />
        </div>
        <span data-testid="table-headless-summary" className="kd:text-xs kd:text-foreground-muted">
          Terpilih: {snap.selectedIds.length} · Halaman {snap.currentPage}/{snap.totalPages} ({snap.totalItems} data)
        </span>
      </div>

      <Table caption="Tabel pesanan dengan createTableController">
        <TableHeader>
          <TableHeaderRow>
            <TableCheckboxHeaderCell {...table.bindHeaderCheckbox()} />
            <TableNoHeaderCell>No</TableNoHeaderCell>
            <TableHeaderCell {...table.bindHeaderSort('customer')}>Pelanggan</TableHeaderCell>
            <TableHeaderCell {...table.bindHeaderSort('status')}>Status</TableHeaderCell>
            <TableHeaderCell align="right" {...table.bindHeaderSort('amount')}>Total</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {!snap.isEmpty ? (
            snap.visibleRows.map((row, idx) => (
              <TableBodyRow key={row.id} {...table.bindRow(row.id)}>
                <TableCheckboxBodyCell {...table.bindRowCheckbox(row.id)} />
                <TableNoBodyCell no={(snap.currentPage - 1) * snap.pageSize + idx + 1} />
                <TableBodyCell><TableCellValue layout="stacked" secondaryText={`${row.id} · ${row.email}`}>{row.customer}</TableCellValue></TableBodyCell>
                <TableBodyCell><TableCellValue status={row.badge}>{row.status}</TableCellValue></TableBodyCell>
                <TableBodyCell align="right"><TableCellValue align="right">{row.amountText}</TableCellValue></TableBodyCell>
              </TableBodyRow>
            ))
          ) : (
            <TableEmpty colSpan={5} title="Pesanan tidak ditemukan" description="Coba kata kunci pencarian lain." showCTA ctaLabel="Reset Pencarian" onCtaClick={() => table.reset()} />
          )}
        </TableBody>
      </Table>

      <div className="kd:flex kd:items-center kd:justify-end">
        <Pagination {...table.bindPagination()} />
      </div>
    </div>
  );
}

import React from 'react';
import {
  computeTableRowSpans,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
} from '@km-design-system/react';

const INVOICE_ROWS = [
  { id: '1', partner: 'Mitra Bandung', courier: 'JNE Reguler', parcels: 18, feeText: 'Rp 180.000' },
  { id: '2', partner: 'Mitra Bandung', courier: 'SiCepat BEST', parcels: 12, feeText: 'Rp 144.000' },
  { id: '3', partner: 'Mitra Surabaya', courier: 'J&T Express', parcels: 25, feeText: 'Rp 275.000' },
];
const SPANS = computeTableRowSpans(INVOICE_ROWS, ['partner']);

export default function ReactTableSpanScenario() {
  return (
    <div data-testid="scenario-table-span" className="kd:flex kd:flex-col kd:gap-2">
      <Table caption="Rekap biaya ekspedisi dengan merge cell" bordered>
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell rowSpan={2} bordered>Mitra Gudang</TableHeaderCell>
            <TableHeaderCell colSpan={2} align="center" bordered>Volume Pengiriman</TableHeaderCell>
            <TableHeaderCell rowSpan={2} align="right">Biaya</TableHeaderCell>
          </TableHeaderRow>
          <TableHeaderRow>
            <TableHeaderCell bordered>Ekspedisi</TableHeaderCell>
            <TableHeaderCell align="right" bordered>Paket</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {INVOICE_ROWS.map((row, idx) => {
            const partnerSpan = SPANS.partner?.[idx] ?? 1;
            return (
              <TableBodyRow key={row.id}>
                {partnerSpan > 0 && (
                  <TableBodyCell rowSpan={partnerSpan} bordered className="kd:font-medium">
                    {row.partner}
                  </TableBodyCell>
                )}
                <TableBodyCell bordered>{row.courier}</TableBodyCell>
                <TableBodyCell align="right" bordered>{row.parcels}</TableBodyCell>
                <TableBodyCell align="right">{row.feeText}</TableBodyCell>
              </TableBodyRow>
            );
          })}
        </TableBody>
        <TableFooter>
          <TableBodyRow>
            <TableBodyCell colSpan={3} align="right" bordered className="kd:font-semibold">
              Total Tagihan Ekspedisi (colSpan=3)
            </TableBodyCell>
            <TableBodyCell align="right" className="kd:font-semibold">Rp 599.000</TableBodyCell>
          </TableBodyRow>
        </TableFooter>
      </Table>
    </div>
  );
}

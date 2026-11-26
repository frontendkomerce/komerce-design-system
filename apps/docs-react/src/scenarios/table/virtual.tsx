import React, { useEffect, useState } from 'react';
import {
  createTableController,
  Badge,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableVirtualSpacer,
} from '@komerce-design/react';

function createBatch(start: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    const idx = start + i + 1;
    return {
      id: `AWB-${1000 + idx}`,
      merchant: `Merchant #${idx}`,
      courier: idx % 2 === 0 ? 'JNE Reguler' : 'SiCepat BEST',
      amountText: `Rp ${(idx * 25000).toLocaleString('id-ID')}`,
    };
  });
}

export default function ReactTableVirtualScenario() {
  const [table] = useState(() =>
    createTableController({
      rows: createBatch(0, 60),
      getRowId: (r) => r.id,
      virtual: { enabled: true, itemHeight: 44, containerHeight: 220, overscan: 2 },
      infinite: {
        enabled: true,
        hasMore: true,
        threshold: 48,
        onLoadMore: () => {
          const cur = table.getState().allRows.length;
          if (cur >= 120) {
            table.setHasMore(false);
            return;
          }
          table.appendRows(createBatch(cur, 30), { hasMore: cur + 30 < 120 });
        },
      },
    })
  );
  const [snap, setSnap] = useState(() => table.getState());
  useEffect(() => table.subscribe(() => setSnap(table.getState())), [table]);

  return (
    <div data-testid="scenario-table-virtual" className="kd:flex kd:flex-col kd:gap-2">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <div className="kd:flex kd:items-center kd:gap-2">
          <Badge variant="primary">DOM Aktif: {snap.virtualRows.length} baris</Badge>
          <span data-testid="table-virtual-total" className="kd:text-xs kd:text-foreground-muted">
            Dataset: {snap.allRows.length} baris (Window #{snap.virtualWindow.startIndex + 1}–#{snap.virtualWindow.endIndex})
          </span>
        </div>
        {snap.hasMore && (
          <Button size="mini" variant="outline" onClick={() => void table.triggerLoadMore()}>
            + Muat 30 Baris Lagi
          </Button>
        )}
      </div>

      <Table
        caption="Virtual & infinite scroll manifest"
        striped
        compact
        ariaRowCount={snap.visibleRows.length}
        {...table.bindVirtualScroll()}
        onReachEnd={() => void table.triggerLoadMore()}
      >
        <TableHeader sticky>
          <TableHeaderRow>
            <TableHeaderCell>Resi AWB</TableHeaderCell>
            <TableHeaderCell>Merchant</TableHeaderCell>
            <TableHeaderCell>Ekspedisi</TableHeaderCell>
            <TableHeaderCell align="right">Nilai COD</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          <TableVirtualSpacer colSpan={4} height={snap.virtualWindow.paddingTop} />
          {snap.virtualRows.map((row, idx) => (
            <TableBodyRow key={row.id} ariaRowIndex={snap.virtualWindow.startIndex + idx + 1}>
              <TableBodyCell className="kd:font-mono kd:text-xs">{row.id}</TableBodyCell>
              <TableBodyCell>{row.merchant}</TableBodyCell>
              <TableBodyCell>{row.courier}</TableBodyCell>
              <TableBodyCell align="right">{row.amountText}</TableBodyCell>
            </TableBodyRow>
          ))}
          <TableVirtualSpacer colSpan={4} height={snap.virtualWindow.paddingBottom} />
        </TableBody>
      </Table>
    </div>
  );
}

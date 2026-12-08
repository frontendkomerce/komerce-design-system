import React, { useState } from 'react';
import {
  Badge, Button, Table, TableBody, TableBodyCell, TableBodyRow,
  TableHeader, TableHeaderCell, TableHeaderRow, TableVirtualSpacer, getVirtualWindow,
} from '@km-design-system/react';

const TOTAL_VIRTUAL_ROWS = 10_000;
const VIEWPORT_HEIGHT = 384;
const JUMP_TARGETS = [0, 2500, 7500, 9990] as const;
const CITIES = ['Jakarta Selatan', 'Bandung', 'Surabaya', 'Medan', 'Semarang', 'Yogyakarta', 'Makassar', 'Denpasar'];
const COURIERS = ['SiCepat BEST', 'JNE Reguler', 'J&T Express', 'SAP Cargo'];
const STATUSES: Array<{ label: string; variant: 'success' | 'info' | 'warning' }> = [
  { label: 'Delivered', variant: 'success' },
  { label: 'In Transit', variant: 'info' },
  { label: 'Sorting Hub', variant: 'warning' },
];

function VirtualStreamToolbar(props: {
  rowHeight: 36 | 48; scrollTop: number; activeJump: number | null;
  renderedCount: number; startIndex: number; endIndex: number;
  onRowHeightChange: (next: 36 | 48) => void; onJumpToRow: (rowIndex: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-kd-xl border border-border-default bg-background-subtle p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">O(1) Window Slicing</Badge>
          <span className="text-sm font-semibold text-foreground-default">
            Merender {props.renderedCount} node DOM aktif (baris #{props.startIndex.toLocaleString('id-ID')}–#{Math.max(0, props.endIndex - 1).toLocaleString('id-ID')}) dari 10.000 baris
          </span>
        </div>
        <Badge variant="outline">scrollTop: {Math.round(props.scrollTop).toLocaleString('id-ID')}px</Badge>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-default/70">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-foreground-muted mr-1">Lompat Instan:</span>
          {JUMP_TARGETS.map((idx) => (
            <Button key={idx} size="small" variant={props.activeJump === idx ? 'primary' : 'outline'} onClick={() => props.onJumpToRow(idx)}>
              Row #{idx.toLocaleString('id-ID')}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-foreground-muted mr-1">Tinggi Baris:</span>
          {([36, 48] as const).map((h) => (
            <Button key={h} size="small" variant={props.rowHeight === h ? 'primary' : 'outline'} onClick={() => props.onRowHeightChange(h)}>
              {h}px
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

function VirtualStreamRow(props: { index: number; size: number; highlighted: boolean }) {
  const st = STATUSES[props.index % STATUSES.length]!;
  return (
    <TableBodyRow selected={props.highlighted}>
      <TableBodyCell className="font-mono text-xs">#{props.index.toLocaleString('id-ID')} • AWB-{100000 + props.index}</TableBodyCell>
      <TableBodyCell>Merchant #{(props.index % 450) + 1} — {CITIES[props.index % CITIES.length]}</TableBodyCell>
      <TableBodyCell className="text-xs text-foreground-muted">{COURIERS[props.index % COURIERS.length]} • Hub {(props.index % 18) + 1}</TableBodyCell>
      <TableBodyCell><Badge variant={st.variant}>{st.label}</Badge></TableBodyCell>
      <TableBodyCell align="right" className="font-mono font-medium tabular-nums">Rp {(((props.index % 40) + 3) * 65000).toLocaleString('id-ID')}</TableBodyCell>
    </TableBodyRow>
  );
}

export function VirtualTablePanel() {
  const [scrollTop, setScrollTop] = useState(0);
  const [rowHeight, setRowHeight] = useState<36 | 48>(48);
  const [activeJump, setActiveJump] = useState<number | null>(0);
  const win = getVirtualWindow({ totalItems: TOTAL_VIRTUAL_ROWS, itemHeight: rowHeight, containerHeight: VIEWPORT_HEIGHT, scrollTop, overscan: 4 });

  const jumpToRow = (targetRow: number, height = rowHeight) => {
    const nextTop = Math.min(Math.max(0, TOTAL_VIRTUAL_ROWS * height - VIEWPORT_HEIGHT), targetRow * height);
    setScrollTop(nextTop);
    setActiveJump(targetRow);
  };

  const handleHeightChange = (nextHeight: 36 | 48) => {
    const anchorRow = Math.floor(scrollTop / rowHeight);
    setRowHeight(nextHeight);
    jumpToRow(anchorRow, nextHeight);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <VirtualStreamToolbar rowHeight={rowHeight} scrollTop={scrollTop} activeJump={activeJump} renderedCount={win.virtualItems.length} startIndex={win.startIndex} endIndex={win.endIndex} onRowHeightChange={handleHeightChange} onJumpToRow={(idx) => jumpToRow(idx)} />
      <Table
        caption="Stream Virtual 10.000 Baris Manifest Pengiriman"
        stickyHeader
        maxHeight={`${VIEWPORT_HEIGHT}px`}
        ariaRowCount={TOTAL_VIRTUAL_ROWS}
        onScroll={(e) => {
          const target = (e as { currentTarget?: { scrollTop?: number } })?.currentTarget;
          if (target && typeof target.scrollTop === 'number') setScrollTop(target.scrollTop);
        }}
      >
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell>Baris / Resi</TableHeaderCell>
            <TableHeaderCell>Tujuan Pengiriman</TableHeaderCell>
            <TableHeaderCell>Ekspedisi &amp; Hub</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell align="right">Nilai COD</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          <TableVirtualSpacer colSpan={5} height={win.paddingTop} />
          {win.virtualItems.map((item) => (
            <VirtualStreamRow key={item.index} index={item.index} size={item.size} highlighted={activeJump === item.index} />
          ))}
          <TableVirtualSpacer colSpan={5} height={win.paddingBottom} />
        </TableBody>
      </Table>
    </div>
  );
}

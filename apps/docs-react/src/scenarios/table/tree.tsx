import React from 'react';
import {
  useTable,
  Badge,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableExpandCell,
  TableCellValue,
} from '@km-design-system/react';

interface RegionNode {
  id: string;
  name: string;
  sla: string;
  parcels: number;
  parcelsText: string;
  children?: RegionNode[];
}

const REGIONS: RegionNode[] = [
  {
    id: 'REG-JABAR',
    name: 'Regional Jawa Barat',
    sla: '99.2% Tepat Waktu',
    parcels: 1420,
    parcelsText: '1.420 paket/hari',
    children: [
      { id: 'HUB-BDG', name: 'Hub Bandung Raya', sla: '99.5% Tepat Waktu', parcels: 860, parcelsText: '860 paket/hari' },
      { id: 'HUB-BKS', name: 'Hub Bekasi & Cikarang', sla: '98.9% Tepat Waktu', parcels: 560, parcelsText: '560 paket/hari' },
    ],
  },
  {
    id: 'REG-JATIM',
    name: 'Regional Jawa Timur',
    sla: '98.8% Tepat Waktu',
    parcels: 1150,
    parcelsText: '1.150 paket/hari',
    children: [
      { id: 'HUB-SBY', name: 'Hub Surabaya Kota', sla: '99.1% Tepat Waktu', parcels: 740, parcelsText: '740 paket/hari' },
      { id: 'HUB-MLG', name: 'Hub Malang & Batu', sla: '98.4% Tepat Waktu', parcels: 410, parcelsText: '410 paket/hari' },
    ],
  },
];

export default function ReactTableTreeScenario() {
  const table = useTable({
    rows: REGIONS,
    getRowId: (r) => r.id,
    getSubRows: (r) => r.children,
    defaultExpandAll: true,
  });

  return (
    <div data-testid="scenario-table-tree" className="kd:flex kd:flex-col kd:gap-2">
      <div className="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <div className="kd:flex kd:items-center kd:gap-2">
          <Button size="mini" variant="outline" onClick={() => table.expandAll()}>
            Buka Semua
          </Button>
          <Button size="mini" variant="outline" onClick={() => table.collapseAll()}>
            Tutup Semua
          </Button>
        </div>
        <span data-testid="table-tree-summary" className="kd:text-xs kd:text-foreground-muted">
          Baris Tampil: {table.visibleRows.length} · Terbuka: {table.expandedIds.length}
        </span>
      </div>

      <Table caption="Hierarki gudang regional dengan sub-rows dan sticky columns" bordered>
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell sticky="left" bordered {...table.bindHeaderSort('name')}>
              Wilayah / Hub
            </TableHeaderCell>
            <TableHeaderCell bordered>Kode Hub</TableHeaderCell>
            <TableHeaderCell bordered>Performa SLA</TableHeaderCell>
            <TableHeaderCell sticky="right" align="right" {...table.bindHeaderSort('parcels')}>
              Volume Harian
            </TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {table.visibleRows.map((row) => {
            const meta = table.rowMeta[row.id];
            return (
              <TableBodyRow key={row.id} {...table.bindRow(row.id)}>
                <TableExpandCell sticky="left" bordered {...table.bindExpandTrigger(row.id)}>
                  <span className={meta?.hasChildren ? 'kd:font-semibold' : ''}>{row.name}</span>
                </TableExpandCell>
                <TableBodyCell bordered className="kd:font-mono kd:text-xs">
                  {row.id}
                </TableBodyCell>
                <TableBodyCell bordered>
                  <Badge variant={meta?.hasChildren ? 'primary' : 'secondary'}>{row.sla}</Badge>
                </TableBodyCell>
                <TableBodyCell sticky="right" align="right">
                  <TableCellValue align="right">{row.parcelsText}</TableCellValue>
                </TableBodyCell>
              </TableBodyRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

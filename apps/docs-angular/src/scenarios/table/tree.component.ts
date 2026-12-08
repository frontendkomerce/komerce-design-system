import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import {
  createTableController,
  BadgeModule,
  ButtonModule,
  TableModule,
  TableHeaderModule,
  TableBodyModule,
  TableHeaderRowModule,
  TableHeaderCellModule,
  TableBodyRowModule,
  TableBodyCellModule,
  TableExpandCellModule,
  TableCellValueModule,
} from '@km-design-system/angular';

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

@Component({
  selector: 'scenario-table-tree',
  standalone: true,
  imports: [
    CommonModule,
    BadgeModule,
    ButtonModule,
    TableModule,
    TableHeaderModule,
    TableBodyModule,
    TableHeaderRowModule,
    TableHeaderCellModule,
    TableBodyRowModule,
    TableBodyCellModule,
    TableExpandCellModule,
    TableCellValueModule,
  ],
  template: `
    <div data-testid="scenario-table-tree" class="kd:flex kd:flex-col kd:gap-2">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <div class="kd:flex kd:items-center kd:gap-2">
          <kd-button size="mini" variant="outline" (onClick)="table.expandAll()">
            Buka Semua
          </kd-button>
          <kd-button size="mini" variant="outline" (onClick)="table.collapseAll()">
            Tutup Semua
          </kd-button>
        </div>
        <span data-testid="table-tree-summary" class="kd:text-xs kd:text-foreground-muted">
          Baris Tampil: {{ snap.visibleRows.length }} · Terbuka: {{ snap.expandedIds.length }}
        </span>
      </div>

      <kd-table caption="Hierarki gudang regional dengan sub-rows dan sticky columns" [bordered]="true">
        <kd-table-header>
          <kd-table-header-row>
            <kd-table-header-cell
              sticky="left"
              [bordered]="true"
              [sortable]="true"
              [sortDirection]="snap.sortKey === 'name' ? snap.sortDirection : 'none'"
              (onSort)="table.toggleSort('name')"
            >Wilayah / Hub</kd-table-header-cell>
            <kd-table-header-cell [bordered]="true">Kode Hub</kd-table-header-cell>
            <kd-table-header-cell [bordered]="true">Performa SLA</kd-table-header-cell>
            <kd-table-header-cell
              sticky="right"
              align="right"
              [sortable]="true"
              [sortDirection]="snap.sortKey === 'parcels' ? snap.sortDirection : 'none'"
              (onSort)="table.toggleSort('parcels')"
            >Volume Harian</kd-table-header-cell>
          </kd-table-header-row>
        </kd-table-header>
        <kd-table-body>
          <kd-table-body-row
            *ngFor="let row of snap.visibleRows"
            [expanded]="table.isExpanded(row.id)"
          >
            <kd-table-expand-cell
              sticky="left"
              [bordered]="true"
              [expanded]="table.isExpanded(row.id)"
              [expandable]="snap.rowMeta[row.id].hasChildren"
              [depth]="snap.rowMeta[row.id].depth"
              (onToggle)="table.toggleExpand(row.id)"
            >
              <span [class]="snap.rowMeta[row.id].hasChildren ? 'kd:font-semibold' : ''">{{ row.name }}</span>
            </kd-table-expand-cell>
            <kd-table-body-cell [bordered]="true" className="kd:font-mono kd:text-xs">
              {{ row.id }}
            </kd-table-body-cell>
            <kd-table-body-cell [bordered]="true">
              <kd-badge [variant]="snap.rowMeta[row.id].hasChildren ? 'primary' : 'secondary'">{{ row.sla }}</kd-badge>
            </kd-table-body-cell>
            <kd-table-body-cell sticky="right" align="right">
              <kd-table-cell-value align="right">{{ row.parcelsText }}</kd-table-cell-value>
            </kd-table-body-cell>
          </kd-table-body-row>
        </kd-table-body>
      </kd-table>
    </div>
  `,
})
export class TableTreeScenarioComponent implements OnDestroy {
  table = createTableController({
    rows: REGIONS,
    getRowId: (r) => r.id,
    getSubRows: (r) => r.children,
    defaultExpandAll: true,
  });
  snap = this.table.getState();
  private unsub = this.table.subscribe(() => {
    this.snap = this.table.getState();
  });

  ngOnDestroy() {
    this.unsub();
  }
}
export default TableTreeScenarioComponent;

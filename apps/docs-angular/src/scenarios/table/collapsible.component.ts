import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import {
  createTableController,
  TableModule,
  TableHeaderModule,
  TableBodyModule,
  TableHeaderRowModule,
  TableHeaderCellModule,
  TableBodyRowModule,
  TableBodyCellModule,
  TableExpandCellModule,
  TableExpandableRowModule,
  TableCellValueModule,
  BadgeModule,
} from '@km-design-system/angular';

const BUNDLES = [
  { id: 'BND-01', customer: 'Budi Santoso', courier: 'JNE Reguler', amount: 'Rp 1.450.000', detail: '2x Sepatu Lari Pro + 1x Kaos Kaki Olahraga (Resi: JNE-882910)' },
  { id: 'BND-02', customer: 'Sari Wulandari', courier: 'SiCepat BEST', amount: 'Rp 850.000', detail: '1x Jaket Windbreaker Outdoor + 1x Topi Rimba (Resi: SCP-991023)' },
];

@Component({
  selector: 'scenario-table-collapsible',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TableHeaderModule,
    TableBodyModule,
    TableHeaderRowModule,
    TableHeaderCellModule,
    TableBodyRowModule,
    TableBodyCellModule,
    TableExpandCellModule,
    TableExpandableRowModule,
    TableCellValueModule,
    BadgeModule,
  ],
  template: `
    <div data-testid="scenario-table-collapsible" class="kd:flex kd:flex-col kd:gap-2">
      <kd-table caption="Tabel pesanan dengan baris detail collapsible">
        <kd-table-header>
          <kd-table-header-row>
            <kd-table-header-cell className="kd:w-11"><span class="kd:sr-only">Detail</span></kd-table-header-cell>
            <kd-table-header-cell>ID Paket</kd-table-header-cell>
            <kd-table-header-cell>Pelanggan</kd-table-header-cell>
            <kd-table-header-cell>Ekspedisi</kd-table-header-cell>
            <kd-table-header-cell align="right">Total</kd-table-header-cell>
          </kd-table-header-row>
        </kd-table-header>
        <kd-table-body>
          <ng-container *ngFor="let row of snap.visibleRows">
            <kd-table-body-row [expanded]="table.isExpanded(row.id)">
              <kd-table-expand-cell
                [expanded]="table.isExpanded(row.id)"
                (onToggle)="table.toggleExpand(row.id)"
              ></kd-table-expand-cell>
              <kd-table-body-cell className="kd:font-medium">{{ row.id }}</kd-table-body-cell>
              <kd-table-body-cell><kd-table-cell-value>{{ row.customer }}</kd-table-cell-value></kd-table-body-cell>
              <kd-table-body-cell><kd-badge variant="secondary">{{ row.courier }}</kd-badge></kd-table-body-cell>
              <kd-table-body-cell align="right"><kd-table-cell-value align="right">{{ row.amount }}</kd-table-cell-value></kd-table-body-cell>
            </kd-table-body-row>
            <kd-table-expandable-row [expanded]="table.isExpanded(row.id)" [colSpan]="5">
              <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
                <span><strong>Rincian {{ row.id }}:</strong> {{ row.detail }}</span>
                <kd-badge variant="primary">Collapsible Detail</kd-badge>
              </div>
            </kd-table-expandable-row>
          </ng-container>
        </kd-table-body>
      </kd-table>
    </div>
  `,
})
export class TableCollapsibleScenarioComponent implements OnDestroy {
  table = createTableController({
    rows: BUNDLES,
    getRowId: (r) => r.id,
    initialExpandedIds: ['BND-01'],
  });
  snap = this.table.getState();
  private unsub = this.table.subscribe(() => {
    this.snap = this.table.getState();
  });

  ngOnDestroy() {
    this.unsub();
  }
}
export default TableCollapsibleScenarioComponent;

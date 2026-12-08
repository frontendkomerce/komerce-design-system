import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  computeTableRowSpans,
  TableModule,
  TableHeaderModule,
  TableBodyModule,
  TableFooterModule,
  TableHeaderRowModule,
  TableHeaderCellModule,
  TableBodyRowModule,
  TableBodyCellModule,
} from '@km-design-system/angular';

const INVOICE_ROWS = [
  { id: '1', partner: 'Mitra Bandung', courier: 'JNE Reguler', parcels: 18, feeText: 'Rp 180.000' },
  { id: '2', partner: 'Mitra Bandung', courier: 'SiCepat BEST', parcels: 12, feeText: 'Rp 144.000' },
  { id: '3', partner: 'Mitra Surabaya', courier: 'J&T Express', parcels: 25, feeText: 'Rp 275.000' },
];

@Component({
  selector: 'scenario-table-span',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TableHeaderModule,
    TableBodyModule,
    TableFooterModule,
    TableHeaderRowModule,
    TableHeaderCellModule,
    TableBodyRowModule,
    TableBodyCellModule,
  ],
  template: `
    <div data-testid="scenario-table-span" class="kd:flex kd:flex-col kd:gap-2">
      <kd-table caption="Rekap biaya ekspedisi dengan merge cell" [bordered]="true">
        <kd-table-header>
          <kd-table-header-row>
            <kd-table-header-cell [rowSpan]="2" [bordered]="true">Mitra Gudang</kd-table-header-cell>
            <kd-table-header-cell [colSpan]="2" align="center" [bordered]="true">Volume Pengiriman</kd-table-header-cell>
            <kd-table-header-cell [rowSpan]="2" align="right">Biaya</kd-table-header-cell>
          </kd-table-header-row>
          <kd-table-header-row>
            <kd-table-header-cell [bordered]="true">Ekspedisi</kd-table-header-cell>
            <kd-table-header-cell align="right" [bordered]="true">Paket</kd-table-header-cell>
          </kd-table-header-row>
        </kd-table-header>
        <kd-table-body>
          <kd-table-body-row *ngFor="let row of rows; let idx = index">
            <kd-table-body-cell
              *ngIf="getPartnerSpan(idx) > 0"
              [rowSpan]="getPartnerSpan(idx)"
              [bordered]="true"
              className="kd:font-medium"
            >{{ row.partner }}</kd-table-body-cell>
            <kd-table-body-cell [bordered]="true">{{ row.courier }}</kd-table-body-cell>
            <kd-table-body-cell align="right" [bordered]="true">{{ row.parcels }}</kd-table-body-cell>
            <kd-table-body-cell align="right">{{ row.feeText }}</kd-table-body-cell>
          </kd-table-body-row>
        </kd-table-body>
        <kd-table-footer>
          <kd-table-body-row>
            <kd-table-body-cell [colSpan]="3" align="right" [bordered]="true" className="kd:font-semibold">
              Total Tagihan Ekspedisi (colSpan=3)
            </kd-table-body-cell>
            <kd-table-body-cell align="right" className="kd:font-semibold">Rp 599.000</kd-table-body-cell>
          </kd-table-body-row>
        </kd-table-footer>
      </kd-table>
    </div>
  `,
})
export class TableSpanScenarioComponent {
  rows = INVOICE_ROWS;
  spans = computeTableRowSpans(INVOICE_ROWS, ['partner']);

  getPartnerSpan(idx: number): number {
    return this.spans['partner']?.[idx] ?? 1;
  }
}
export default TableSpanScenarioComponent;

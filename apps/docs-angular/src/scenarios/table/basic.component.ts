import { Component } from '@angular/core';
import {
  TableBodyCellModule,
  TableBodyRowModule,
  TableCellValueModule,
  TableCheckboxBodyCellModule,
  TableCheckboxHeaderCellModule,
  TableHeaderCellModule,
  TableHeaderRowModule,
  TableModule,
  TableNoBodyCellModule,
  TableNoHeaderCellModule,
} from '@komerce-design/angular';

@Component({
  selector: 'scenario-table-basic',
  standalone: true,
  imports: [
    TableModule,
    TableHeaderRowModule,
    TableHeaderCellModule,
    TableBodyRowModule,
    TableBodyCellModule,
    TableCellValueModule,
    TableCheckboxHeaderCellModule,
    TableCheckboxBodyCellModule,
    TableNoHeaderCellModule,
    TableNoBodyCellModule,
  ],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-2">
      <kd-table caption="Daftar pesanan pelanggan">
        <thead>
          <kd-table-header-row>
            <kd-table-checkbox-header-cell
              [checked]="all"
              [indeterminate]="some"
              (onCheckedChange)="toggleAll($event)"
            ></kd-table-checkbox-header-cell>
            <kd-table-no-header-cell></kd-table-no-header-cell>
            <kd-table-header-cell [sortable]="true" [sortDirection]="sortDir" (onSort)="cycleSort()">
              Pelanggan
            </kd-table-header-cell>
            <kd-table-header-cell>Status</kd-table-header-cell>
            <kd-table-header-cell align="right">Total</kd-table-header-cell>
          </kd-table-header-row>
        </thead>
        <tbody>
          <kd-table-body-row [selected]="row1">
            <kd-table-checkbox-body-cell [checked]="row1" (onCheckedChange)="row1 = $event"></kd-table-checkbox-body-cell>
            <kd-table-no-body-cell [no]="1"></kd-table-no-body-cell>
            <kd-table-body-cell><kd-table-cell-value layout="stacked" secondaryText="budi@komerce.id">Budi Santoso</kd-table-cell-value></kd-table-body-cell>
            <kd-table-body-cell><kd-table-cell-value status="success">Selesai</kd-table-cell-value></kd-table-body-cell>
            <kd-table-body-cell align="right"><kd-table-cell-value align="right">Rp 450.000</kd-table-cell-value></kd-table-body-cell>
          </kd-table-body-row>
          <kd-table-body-row [selected]="row2">
            <kd-table-checkbox-body-cell [checked]="row2" (onCheckedChange)="row2 = $event"></kd-table-checkbox-body-cell>
            <kd-table-no-body-cell [no]="2"></kd-table-no-body-cell>
            <kd-table-body-cell><kd-table-cell-value layout="stacked" secondaryText="sari@komerce.id">Sari Wulandari</kd-table-cell-value></kd-table-body-cell>
            <kd-table-body-cell><kd-table-cell-value status="warning">Diproses</kd-table-cell-value></kd-table-body-cell>
            <kd-table-body-cell align="right"><kd-table-cell-value align="right">Rp 280.000</kd-table-cell-value></kd-table-body-cell>
          </kd-table-body-row>
        </tbody>
      </kd-table>
      <span data-testid="table-sort-state" class="kd:text-xs kd:text-foreground-muted">
        Urutan: {{ sortDir }}
      </span>
    </div>
  `,
})
export class TableBasicScenarioComponent {
  row1 = false;
  row2 = true;
  sortDir: 'none' | 'asc' | 'desc' = 'none';

  get all(): boolean {
    return this.row1 && this.row2;
  }

  get some(): boolean {
    return (this.row1 || this.row2) && !this.all;
  }

  toggleAll(v: boolean) {
    this.row1 = v;
    this.row2 = v;
  }

  cycleSort() {
    this.sortDir = this.sortDir === 'none' ? 'asc' : this.sortDir === 'asc' ? 'desc' : 'none';
  }
}
export default TableBasicScenarioComponent;

import { CommonModule } from '@angular/common';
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
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-table-basic',
  standalone: true,
  imports: [
    CommonModule,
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
          <kd-table-body-row *ngFor="let row of sortedOrders; let idx = index" [selected]="selectedIds.includes(row.id)">
            <kd-table-checkbox-body-cell [checked]="selectedIds.includes(row.id)" (onCheckedChange)="toggleRow(row.id, $event)"></kd-table-checkbox-body-cell>
            <kd-table-no-body-cell [no]="idx + 1"></kd-table-no-body-cell>
            <kd-table-body-cell><kd-table-cell-value layout="stacked" [secondaryText]="row.email">{{ row.customer }}</kd-table-cell-value></kd-table-body-cell>
            <kd-table-body-cell><kd-table-cell-value [status]="row.badgeStatus">{{ row.status }}</kd-table-cell-value></kd-table-body-cell>
            <kd-table-body-cell align="right"><kd-table-cell-value align="right">{{ row.amountText }}</kd-table-cell-value></kd-table-body-cell>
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
  orders = [
    { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badgeStatus: 'success' as const, amountText: 'Rp 450.000' },
    { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komerce.id', status: 'Diproses', badgeStatus: 'warning' as const, amountText: 'Rp 280.000' },
  ];
  selectedIds: string[] = ['ORD-02'];
  sortDir: 'none' | 'asc' | 'desc' = 'none';

  get all(): boolean {
    return this.selectedIds.length === this.orders.length;
  }

  get some(): boolean {
    return this.selectedIds.length > 0 && !this.all;
  }

  get sortedOrders() {
    if (this.sortDir === 'none') return this.orders;
    return [...this.orders].sort((a, b) =>
      this.sortDir === 'asc' ? a.customer.localeCompare(b.customer) : b.customer.localeCompare(a.customer)
    );
  }

  toggleAll(v: boolean) {
    this.selectedIds = v ? this.orders.map((o) => o.id) : [];
  }

  toggleRow(id: string, v: boolean) {
    this.selectedIds = v ? [...this.selectedIds.filter((x) => x !== id), id] : this.selectedIds.filter((x) => x !== id);
  }

  cycleSort() {
    this.sortDir = this.sortDir === 'none' ? 'asc' : this.sortDir === 'asc' ? 'desc' : 'none';
  }
}
export default TableBasicScenarioComponent;

import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import {
  createTableController,
  BadgeModule,
  ButtonModule,
  InputTextModule,
  PaginationModule,
  TableModule,
  TableHeaderModule,
  TableBodyModule,
  TableHeaderRowModule,
  TableHeaderCellModule,
  TableCheckboxHeaderCellModule,
  TableNoHeaderCellModule,
  TableBodyRowModule,
  TableBodyCellModule,
  TableCheckboxBodyCellModule,
  TableNoBodyCellModule,
  TableCellValueModule,
  TableEmptyModule,
  TableLoadingModule,
} from '@km-design-system/angular';

const ORDERS = [
  { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Selesai', badge: 'success' as const, amount: 450000, amountText: 'Rp 450.000' },
  { id: 'ORD-02', customer: 'Sari Wulandari', email: 'sari@komship.id', status: 'Diproses', badge: 'warning' as const, amount: 280000, amountText: 'Rp 280.000' },
  { id: 'ORD-03', customer: 'Andi Wijaya', email: 'andi@kompack.id', status: 'Selesai', badge: 'success' as const, amount: 1250000, amountText: 'Rp 1.250.000' },
  { id: 'ORD-04', customer: 'Dewi Lestari', email: 'dewi@komtim.id', status: 'Dikirim', badge: 'info' as const, amount: 640000, amountText: 'Rp 640.000' },
  { id: 'ORD-05', customer: 'Rizky Pratama', email: 'rizky@komads.id', status: 'Selesai', badge: 'success' as const, amount: 890000, amountText: 'Rp 890.000' },
];

@Component({
  selector: 'scenario-table-headless',
  standalone: true,
  imports: [
    CommonModule,
    BadgeModule,
    ButtonModule,
    InputTextModule,
    PaginationModule,
    TableModule,
    TableHeaderModule,
    TableBodyModule,
    TableHeaderRowModule,
    TableHeaderCellModule,
    TableCheckboxHeaderCellModule,
    TableNoHeaderCellModule,
    TableBodyRowModule,
    TableBodyCellModule,
    TableCheckboxBodyCellModule,
    TableNoBodyCellModule,
    TableCellValueModule,
    TableEmptyModule,
    TableLoadingModule,
  ],
  template: `
    <div data-testid="scenario-table-headless" class="kd:flex kd:flex-col kd:gap-3">
      <div class="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
        <div class="kd:w-64">
          <kd-input-text
            label="Cari Pesanan"
            placeholder="Ketik nama, ID, atau status..."
            [showHint]="false"
            [value]="snap.query"
            (onValueChange)="table.setQuery($event)"
          ></kd-input-text>
        </div>
        <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
          <ng-container *ngIf="snap.selectedIds.length > 0">
            <kd-badge variant="primary">{{ snap.selectedIds.length }} dipilih</kd-badge>
            <kd-button size="mini" variant="outline" (onClick)="table.clearSelection()">
              Reset Pilihan
            </kd-button>
          </ng-container>
          <kd-button size="mini" variant="outline" (onClick)="isLoading = !isLoading">
            {{ isLoading ? 'Selesai Loading' : 'Simulasi Loading' }}
          </kd-button>
          <kd-button size="mini" variant="outline" (onClick)="table.setQuery('TIDAK-ADA-999')">
            Simulasi Kosong
          </kd-button>
          <span data-testid="table-headless-summary" class="kd:text-xs kd:text-foreground-muted">
            Terpilih: {{ snap.selectedIds.length }} · Halaman {{ snap.currentPage }}/{{ snap.totalPages }} ({{ snap.totalItems }} data)
          </span>
        </div>
      </div>

      <kd-table caption="Tabel pesanan dengan createTableController">
        <kd-table-header>
          <kd-table-header-row>
            <kd-table-checkbox-header-cell
              [checked]="snap.selectionState.checked"
              [indeterminate]="snap.selectionState.indeterminate"
              (onCheckedChange)="table.toggleAllVisible($event)"
            ></kd-table-checkbox-header-cell>
            <kd-table-no-header-cell>No</kd-table-no-header-cell>
            <kd-table-header-cell
              [sortable]="true"
              [sortDirection]="snap.sortKey === 'customer' ? snap.sortDirection : 'none'"
              (onSort)="table.toggleSort('customer')"
            >Pelanggan</kd-table-header-cell>
            <kd-table-header-cell
              [sortable]="true"
              [sortDirection]="snap.sortKey === 'status' ? snap.sortDirection : 'none'"
              (onSort)="table.toggleSort('status')"
            >Status</kd-table-header-cell>
            <kd-table-header-cell
              align="right"
              [sortable]="true"
              [sortDirection]="snap.sortKey === 'amount' ? snap.sortDirection : 'none'"
              (onSort)="table.toggleSort('amount')"
            >Total</kd-table-header-cell>
          </kd-table-header-row>
        </kd-table-header>
        <kd-table-body>
          <kd-table-loading *ngIf="isLoading" [colSpan]="5" label="Memuat data pesanan..."></kd-table-loading>
          <ng-container *ngIf="!isLoading && !snap.isEmpty">
            <kd-table-body-row
              *ngFor="let row of snap.visibleRows; let idx = index"
              [selected]="snap.selectedIds.includes(row.id)"
            >
              <kd-table-checkbox-body-cell
                [checked]="snap.selectedIds.includes(row.id)"
                (onCheckedChange)="table.toggleRow(row.id, $event)"
              ></kd-table-checkbox-body-cell>
              <kd-table-no-body-cell [no]="(snap.currentPage - 1) * snap.pageSize + idx + 1"></kd-table-no-body-cell>
              <kd-table-body-cell>
                <kd-table-cell-value layout="stacked" [secondaryText]="row.id + ' · ' + row.email">{{ row.customer }}</kd-table-cell-value>
              </kd-table-body-cell>
              <kd-table-body-cell>
                <kd-table-cell-value [status]="row.badge">{{ row.status }}</kd-table-cell-value>
              </kd-table-body-cell>
              <kd-table-body-cell align="right">
                <kd-table-cell-value align="right">{{ row.amountText }}</kd-table-cell-value>
              </kd-table-body-cell>
            </kd-table-body-row>
          </ng-container>
          <kd-table-empty
            *ngIf="!isLoading && snap.isEmpty"
            [colSpan]="5"
            title="Pesanan tidak ditemukan"
            description="Coba kata kunci pencarian lain."
            [showCTA]="true"
            ctaLabel="Reset Pencarian"
            (onCtaClick)="table.reset()"
          ></kd-table-empty>
        </kd-table-body>
      </kd-table>

      <div class="kd:flex kd:items-center kd:justify-end">
        <kd-pagination
          [currentPage]="snap.currentPage"
          [totalPages]="snap.totalPages"
          (onPageChange)="table.setPage($event)"
        ></kd-pagination>
      </div>
    </div>
  `,
})
export class TableHeadlessScenarioComponent implements OnDestroy {
  table = createTableController({
    rows: ORDERS,
    getRowId: (r) => r.id,
    searchKeys: ['id', 'customer', 'email', 'status'],
    initialPageSize: 3,
    initialSelectedIds: ['ORD-01'],
  });
  snap = this.table.getState();
  isLoading = false;
  private unsub = this.table.subscribe(() => {
    this.snap = this.table.getState();
  });

  ngOnDestroy() {
    this.unsub();
  }
}
export default TableHeadlessScenarioComponent;

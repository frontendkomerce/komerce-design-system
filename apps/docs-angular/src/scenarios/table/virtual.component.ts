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
  TableVirtualSpacerModule,
} from '@km-design-system/angular';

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

@Component({
  selector: 'scenario-table-virtual',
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
    TableVirtualSpacerModule,
  ],
  template: `
    <div data-testid="scenario-table-virtual" class="kd:flex kd:flex-col kd:gap-2">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <div class="kd:flex kd:items-center kd:gap-2">
          <kd-badge variant="primary">DOM Aktif: {{ snap.virtualRows.length }} baris</kd-badge>
          <span data-testid="table-virtual-total" class="kd:text-xs kd:text-foreground-muted">
            Dataset: {{ snap.allRows.length }} baris (Window #{{ snap.virtualWindow.startIndex + 1 }}–#{{ snap.virtualWindow.endIndex }})
          </span>
        </div>
        <kd-button *ngIf="snap.hasMore" size="mini" variant="outline" (onClick)="table.triggerLoadMore()">
          + Muat 30 Baris Lagi
        </kd-button>
      </div>

      <kd-table
        caption="Virtual & infinite scroll manifest"
        [striped]="true"
        [compact]="true"
        [stickyHeader]="true"
        maxHeight="220px"
        [ariaRowCount]="snap.hasMore ? -1 : snap.visibleRows.length"
        (onScroll)="handleScroll($event)"
        (onReachEnd)="table.triggerLoadMore()"
      >
        <kd-table-header>
          <kd-table-header-row>
            <kd-table-header-cell>Resi AWB</kd-table-header-cell>
            <kd-table-header-cell>Merchant</kd-table-header-cell>
            <kd-table-header-cell>Ekspedisi</kd-table-header-cell>
            <kd-table-header-cell align="right">Nilai COD</kd-table-header-cell>
          </kd-table-header-row>
        </kd-table-header>
        <kd-table-body>
          <kd-table-virtual-spacer [colSpan]="4" [height]="snap.virtualWindow.paddingTop"></kd-table-virtual-spacer>
          <kd-table-body-row
            *ngFor="let row of snap.virtualRows; let idx = index"
            [ariaRowIndex]="snap.virtualWindow.startIndex + idx + 1"
          >
            <kd-table-body-cell className="kd:font-mono kd:text-xs">{{ row.id }}</kd-table-body-cell>
            <kd-table-body-cell>{{ row.merchant }}</kd-table-body-cell>
            <kd-table-body-cell>{{ row.courier }}</kd-table-body-cell>
            <kd-table-body-cell align="right">{{ row.amountText }}</kd-table-body-cell>
          </kd-table-body-row>
          <kd-table-virtual-spacer [colSpan]="4" [height]="snap.virtualWindow.paddingBottom"></kd-table-virtual-spacer>
        </kd-table-body>
      </kd-table>
    </div>
  `,
})
export class TableVirtualScenarioComponent implements OnDestroy {
  table = createTableController({
    rows: createBatch(0, 60),
    getRowId: (r) => r.id,
    virtual: { enabled: true, itemHeight: 33, containerHeight: 220, overscan: 2 },
    infinite: {
      enabled: true,
      hasMore: true,
      threshold: 48,
      onLoadMore: () => {
        const cur = this.table.getState().allRows.length;
        if (cur >= 120) {
          this.table.setHasMore(false);
          return;
        }
        this.table.appendRows(createBatch(cur, 30), { hasMore: cur + 30 < 120 });
      },
    },
  });
  snap = this.table.getState();
  private unsub = this.table.subscribe(() => {
    this.snap = this.table.getState();
  });

  handleScroll(e: unknown) {
    const ev = e as { currentTarget?: { scrollTop?: number }; target?: { scrollTop?: number } } | null;
    const el = ev?.currentTarget ?? ev?.target;
    if (el && typeof el.scrollTop === 'number') {
      this.table.setScrollTop(el.scrollTop);
    }
  }

  ngOnDestroy() {
    this.unsub();
  }
}
export default TableVirtualScenarioComponent;

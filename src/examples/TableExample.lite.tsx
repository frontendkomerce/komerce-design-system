import { Show, For, useStore } from '@builder.io/mitosis';
import { sortTableRows } from '../components/utils';
import Table from '../components/Table.lite';
import TableHeaderRow from '../components/TableHeaderRow.lite';
import TableHeaderCell from '../components/TableHeaderCell.lite';
import TableBodyRow from '../components/TableBodyRow.lite';
import TableBodyCell from '../components/TableBodyCell.lite';
import TableCellValue from '../components/TableCellValue.lite';
import TableCheckboxHeaderCell from '../components/TableCheckboxHeaderCell.lite';
import TableCheckboxBodyCell from '../components/TableCheckboxBodyCell.lite';
import TableNoHeaderCell from '../components/TableNoHeaderCell.lite';
import TableNoBodyCell from '../components/TableNoBodyCell.lite';
import TableExpandCell from '../components/TableExpandCell.lite';
import TableExpandableRow from '../components/TableExpandableRow.lite';
import TableEmpty from '../components/TableEmpty.lite';

export default function TableExample() {
  const state = useStore({
    selectedIds: ['ORD-02'] as string[], expandedIds: ['ORD-01'] as string[], showEmpty: false,
    sortKey: 'none' as 'none' | 'customer' | 'amount', sortDir: 'none' as 'asc' | 'desc' | 'none',
    orders: [
      { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Completed', badgeStatus: 'success' as 'success' | 'warning' | 'info', amount: 1450000, amountText: 'Rp 1.450.000', itemsText: 'Bundling 2x Sepatu Lari + 1x Kaos Kaki (JNE Reguler)' },
      { id: 'ORD-02', customer: 'Andi Wijaya', email: 'andi@kompack.id', status: 'Pending', badgeStatus: 'warning' as 'success' | 'warning' | 'info', amount: 850000, amountText: 'Rp 850.000', itemsText: '1x Jaket Windbreaker Outdoor (SiCepat BEST)' },
      { id: 'ORD-03', customer: 'Siti Aminah', email: 'siti@komship.id', status: 'Processing', badgeStatus: 'info' as 'success' | 'warning' | 'info', amount: 2300000, amountText: 'Rp 2.300.000', itemsText: 'Bundling 3x Kemeja Flanel + 2x Chino Pants (J&T Express)' },
    ],
    get allChecked() { return state.selectedIds.length === state.orders.length; },
    get isIndeterminate() { return state.selectedIds.length > 0 && state.selectedIds.length < state.orders.length; },
    toggleAll(checked: boolean) { state.selectedIds = checked ? state.orders.map((o) => o.id) : []; },
    toggleRow(id: string, checked: boolean) { state.selectedIds = checked ? [...state.selectedIds.filter((x) => x !== id), id] : state.selectedIds.filter((x) => x !== id); },
    toggleExpand(id: string) { state.expandedIds = state.expandedIds.includes(id) ? state.expandedIds.filter((x) => x !== id) : [...state.expandedIds, id]; },
    cycleSort(key: 'customer' | 'amount') {
      if (state.sortKey !== key) { state.sortKey = key; state.sortDir = 'asc'; }
      else if (state.sortDir === 'asc') state.sortDir = 'desc';
      else { state.sortDir = 'none'; state.sortKey = 'none'; }
    },
  });

  return (
    <div class="kd:flex kd:w-full kd:flex-col kd:gap-3">
      <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
        <span class="kd:text-xs kd:text-foreground-muted">Klik header <strong>Customer</strong> / <strong>Amount</strong> untuk mengurutkan baris, atau tombol panah untuk membuka detail (collapsible).</span>
        <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:border kd:border-border-default kd:bg-background-default kd:px-2.5 kd:py-1 kd:text-xs kd:font-medium kd:text-foreground-default kd:hover:bg-background-muted" onClick={() => { state.showEmpty = !state.showEmpty; }}>{state.showEmpty ? 'Show Populated Rows' : 'Preview Empty State'}</button>
      </div>
      <Table caption="Customer orders">
        <thead>
          <TableHeaderRow>
            <TableHeaderCell className="kd:w-11"><span class="kd:sr-only">Detail</span></TableHeaderCell>
            <TableCheckboxHeaderCell checked={state.allChecked} indeterminate={state.isIndeterminate} onCheckedChange={(checked) => state.toggleAll(checked)} />
            <TableNoHeaderCell>No</TableNoHeaderCell>
            <TableHeaderCell sortable={true} sortDirection={state.sortKey === 'customer' ? state.sortDir : 'none'} onSort={() => state.cycleSort('customer')}>Customer</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell align="right" sortable={true} sortDirection={state.sortKey === 'amount' ? state.sortDir : 'none'} onSort={() => state.cycleSort('amount')}>Amount</TableHeaderCell>
          </TableHeaderRow>
        </thead>
        <tbody>
          <Show when={!state.showEmpty}>
            <For each={sortTableRows(state.orders, state.sortKey === 'none' || state.sortDir === 'none' ? '' : state.sortKey, state.sortDir === 'desc' ? 'desc' : 'asc')}>
              {(order: (typeof state.orders)[number], index: number) => (
                <>
                  <TableBodyRow selected={state.selectedIds.includes(order.id)} expanded={state.expandedIds.includes(order.id)}>
                    <TableExpandCell expanded={state.expandedIds.includes(order.id)} onToggle={() => state.toggleExpand(order.id)} />
                    <TableCheckboxBodyCell checked={state.selectedIds.includes(order.id)} onCheckedChange={(checked) => state.toggleRow(order.id, checked)} />
                    <TableNoBodyCell no={index + 1} />
                    <TableBodyCell><TableCellValue layout="stacked" secondaryText={order.email}>{order.customer}</TableCellValue></TableBodyCell>
                    <TableBodyCell><TableCellValue status={order.badgeStatus}>{order.status}</TableCellValue></TableBodyCell>
                    <TableBodyCell align="right"><TableCellValue align="right">{order.amountText}</TableCellValue></TableBodyCell>
                  </TableBodyRow>
                  <TableExpandableRow expanded={state.expandedIds.includes(order.id)} colSpan={6}><div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2"><div><span class="kd:font-semibold kd:text-foreground-default">Detail {order.id}:</span> <span class="kd:text-foreground-muted">{order.itemsText}</span></div><span class="kd:rounded-full kd:bg-primary-subtle kd:px-2.5 kd:py-0.5 kd:text-xs kd:font-medium kd:text-primary-subtle-foreground">Collapsible Row</span></div></TableExpandableRow>
                </>
              )}
            </For>
          </Show>
          <Show when={state.showEmpty}><TableEmpty colSpan={6} title="No matching orders" description="Try adjusting your search or filter to find what you are looking for." showCTA={true} ctaLabel="Reset Filters" onCtaClick={() => { state.showEmpty = false; }} /></Show>
        </tbody>
        <Show when={!state.showEmpty}>
          <tfoot class="kd:border-t-2 kd:border-border-default kd:bg-background-muted kd:font-medium"><TableBodyRow><TableBodyCell colSpan={5} align="right" className="kd:font-semibold">Total Nilai Pesanan (Merged colSpan=5)</TableBodyCell><TableBodyCell align="right" className="kd:font-semibold">Rp 4.600.000</TableBodyCell></TableBodyRow></tfoot>
        </Show>
      </Table>
    </div>
  );
}

<script lang="ts">
  import { onDestroy } from 'svelte';
  import {
    createTableController,
    Badge,
    Button,
    Table,
    TableHeader,
    TableBody,
    TableHeaderRow,
    TableHeaderCell,
    TableBodyRow,
    TableBodyCell,
    TableVirtualSpacer,
  } from '@km-design-system/svelte';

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

  const table = createTableController({
    rows: createBatch(0, 60),
    getRowId: (r) => r.id,
    virtual: { enabled: true, itemHeight: 33, containerHeight: 220, overscan: 2 },
    infinite: {
      enabled: true,
      hasMore: true,
      threshold: 48,
      onLoadMore: () => {
        const cur = table.getState().allRows.length;
        if (cur >= 120) {
          table.setHasMore(false);
          return;
        }
        table.appendRows(createBatch(cur, 30), { hasMore: cur + 30 < 120 });
      },
    },
  });

  let snap = $state(table.getState());
  const unsub = table.subscribe(() => {
    snap = table.getState();
  });
  onDestroy(unsub);
</script>

<div data-testid="scenario-table-virtual" class="kd:flex kd:flex-col kd:gap-2">
  <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
    <div class="kd:flex kd:items-center kd:gap-2">
      <Badge variant="primary">DOM Aktif: {snap.virtualRows.length} baris</Badge>
      <span data-testid="table-virtual-total" class="kd:text-xs kd:text-foreground-muted">
        Dataset: {snap.allRows.length} baris (Window #{snap.virtualWindow.startIndex + 1}–#{snap.virtualWindow.endIndex})
      </span>
    </div>
    {#if snap.hasMore}
      <Button size="mini" variant="outline" onClick={() => void table.triggerLoadMore()}>
        + Muat 30 Baris Lagi
      </Button>
    {/if}
  </div>

  <Table
    caption="Virtual & infinite scroll manifest"
    striped={true}
    compact={true}
    ariaRowCount={snap.hasMore ? -1 : snap.visibleRows.length}
    {...table.bindVirtualScroll()}
    onReachEnd={() => void table.triggerLoadMore()}
  >
    <TableHeader>
      <TableHeaderRow>
        <TableHeaderCell>Resi AWB</TableHeaderCell>
        <TableHeaderCell>Merchant</TableHeaderCell>
        <TableHeaderCell>Ekspedisi</TableHeaderCell>
        <TableHeaderCell align="right">Nilai COD</TableHeaderCell>
      </TableHeaderRow>
    </TableHeader>
    <TableBody>
      <TableVirtualSpacer colSpan={4} height={snap.virtualWindow.paddingTop} />
      {#each snap.virtualRows as row, idx (row.id)}
        <TableBodyRow ariaRowIndex={snap.virtualWindow.startIndex + idx + 1}>
          <TableBodyCell className="kd:font-mono kd:text-xs">{row.id}</TableBodyCell>
          <TableBodyCell>{row.merchant}</TableBodyCell>
          <TableBodyCell>{row.courier}</TableBodyCell>
          <TableBodyCell align="right">{row.amountText}</TableBodyCell>
        </TableBodyRow>
      {/each}
      <TableVirtualSpacer colSpan={4} height={snap.virtualWindow.paddingBottom} />
    </TableBody>
  </Table>
</div>

<script lang="ts">
  import {
    computeTableRowSpans,
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHeaderRow,
    TableHeaderCell,
    TableBodyRow,
    TableBodyCell,
  } from '@km-design-system/svelte';

  const INVOICE_ROWS = [
    { id: '1', partner: 'Mitra Bandung', courier: 'JNE Reguler', parcels: 18, feeText: 'Rp 180.000' },
    { id: '2', partner: 'Mitra Bandung', courier: 'SiCepat BEST', parcels: 12, feeText: 'Rp 144.000' },
    { id: '3', partner: 'Mitra Surabaya', courier: 'J&T Express', parcels: 25, feeText: 'Rp 275.000' },
  ];
  const SPANS = computeTableRowSpans(INVOICE_ROWS, ['partner']);
</script>

<div data-testid="scenario-table-span" class="kd:flex kd:flex-col kd:gap-2">
  <Table caption="Rekap biaya ekspedisi dengan merge cell" bordered={true}>
    <TableHeader>
      <TableHeaderRow>
        <TableHeaderCell rowSpan={2} bordered={true}>Mitra Gudang</TableHeaderCell>
        <TableHeaderCell colSpan={2} align="center" bordered={true}>Volume Pengiriman</TableHeaderCell>
        <TableHeaderCell rowSpan={2} align="right">Biaya</TableHeaderCell>
      </TableHeaderRow>
      <TableHeaderRow>
        <TableHeaderCell bordered={true}>Ekspedisi</TableHeaderCell>
        <TableHeaderCell align="right" bordered={true}>Paket</TableHeaderCell>
      </TableHeaderRow>
    </TableHeader>
    <TableBody>
      {#each INVOICE_ROWS as row, idx (row.id)}
        <TableBodyRow>
          {#if (SPANS.partner?.[idx] ?? 1) > 0}
            <TableBodyCell rowSpan={SPANS.partner?.[idx] ?? 1} bordered={true} className="kd:font-medium">
              {row.partner}
            </TableBodyCell>
          {/if}
          <TableBodyCell bordered={true}>{row.courier}</TableBodyCell>
          <TableBodyCell align="right" bordered={true}>{row.parcels}</TableBodyCell>
          <TableBodyCell align="right">{row.feeText}</TableBodyCell>
        </TableBodyRow>
      {/each}
    </TableBody>
    <TableFooter>
      <TableBodyRow>
        <TableBodyCell colSpan={3} align="right" bordered={true} className="kd:font-semibold">
          Total Tagihan Ekspedisi (colSpan=3)
        </TableBodyCell>
        <TableBodyCell align="right" className="kd:font-semibold">Rp 599.000</TableBodyCell>
      </TableBodyRow>
    </TableFooter>
  </Table>
</div>

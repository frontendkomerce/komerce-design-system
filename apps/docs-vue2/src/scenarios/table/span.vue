<script>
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
} from '@km-design-system/vue2';

const INVOICE_ROWS = [
  { id: '1', partner: 'Mitra Bandung', courier: 'JNE Reguler', parcels: 18, feeText: 'Rp 180.000' },
  { id: '2', partner: 'Mitra Bandung', courier: 'SiCepat BEST', parcels: 12, feeText: 'Rp 144.000' },
  { id: '3', partner: 'Mitra Surabaya', courier: 'J&T Express', parcels: 25, feeText: 'Rp 275.000' },
];

export default {
  name: 'Vue2TableSpanScenario',
  components: {
    Table,
    TableHeader,
    TableBody,
    TableFooter,
    TableHeaderRow,
    TableHeaderCell,
    TableBodyRow,
    TableBodyCell,
  },
  data() {
    return {
      rows: INVOICE_ROWS,
      spans: computeTableRowSpans(INVOICE_ROWS, ['partner']),
    };
  },
};
</script>

<template>
  <div data-testid="scenario-table-span" class="kd:flex kd:flex-col kd:gap-2">
    <Table caption="Rekap biaya ekspedisi dengan merge cell" :bordered="true">
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell :row-span="2" :bordered="true">Mitra Gudang</TableHeaderCell>
          <TableHeaderCell :col-span="2" align="center" :bordered="true">Volume Pengiriman</TableHeaderCell>
          <TableHeaderCell :row-span="2" align="right">Biaya</TableHeaderCell>
        </TableHeaderRow>
        <TableHeaderRow>
          <TableHeaderCell :bordered="true">Ekspedisi</TableHeaderCell>
          <TableHeaderCell align="right" :bordered="true">Paket</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <TableBodyRow v-for="(row, idx) in rows" :key="row.id">
          <TableBodyCell v-if="(spans.partner[idx] || 0) > 0" :row-span="spans.partner[idx]" :bordered="true" class-name="kd:font-medium">
            {{ row.partner }}
          </TableBodyCell>
          <TableBodyCell :bordered="true">{{ row.courier }}</TableBodyCell>
          <TableBodyCell align="right" :bordered="true">{{ row.parcels }}</TableBodyCell>
          <TableBodyCell align="right">{{ row.feeText }}</TableBodyCell>
        </TableBodyRow>
      </TableBody>
      <TableFooter>
        <TableBodyRow>
          <TableBodyCell :col-span="3" align="right" :bordered="true" class-name="kd:font-semibold">
            Total Tagihan Ekspedisi (colSpan=3)
          </TableBodyCell>
          <TableBodyCell align="right" class-name="kd:font-semibold">Rp 599.000</TableBodyCell>
        </TableBodyRow>
      </TableFooter>
    </Table>
  </div>
</template>

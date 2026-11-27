<script>
import {
  useTable,
  Badge,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableExpandCell,
  TableCellValue,
} from '@komerce-design/vue2';

const REGIONS = [
  {
    id: 'REG-JABAR',
    name: 'Regional Jawa Barat',
    sla: '99.2% Tepat Waktu',
    parcels: 1420,
    parcelsText: '1.420 paket/hari',
    children: [
      { id: 'HUB-BDG', name: 'Hub Bandung Raya', sla: '99.5% Tepat Waktu', parcels: 860, parcelsText: '860 paket/hari' },
      { id: 'HUB-BKS', name: 'Hub Bekasi & Cikarang', sla: '98.9% Tepat Waktu', parcels: 560, parcelsText: '560 paket/hari' },
    ],
  },
  {
    id: 'REG-JATIM',
    name: 'Regional Jawa Timur',
    sla: '98.8% Tepat Waktu',
    parcels: 1150,
    parcelsText: '1.150 paket/hari',
    children: [
      { id: 'HUB-SBY', name: 'Hub Surabaya Kota', sla: '99.1% Tepat Waktu', parcels: 740, parcelsText: '740 paket/hari' },
      { id: 'HUB-MLG', name: 'Hub Malang & Batu', sla: '98.4% Tepat Waktu', parcels: 410, parcelsText: '410 paket/hari' },
    ],
  },
];

export default {
  name: 'Vue2TableTreeScenario',
  components: {
    Badge,
    Button,
    Table,
    TableHeader,
    TableBody,
    TableHeaderRow,
    TableHeaderCell,
    TableBodyRow,
    TableBodyCell,
    TableExpandCell,
    TableCellValue,
  },
  data() {
    const table = useTable({
      rows: REGIONS,
      getRowId: (r) => r.id,
      getSubRows: (r) => r.children,
      defaultExpandAll: true,
    });
    return { table };
  },
  beforeDestroy() {
    this.table.dispose();
  },
};
</script>

<template>
  <div data-testid="scenario-table-tree" class="kd:flex kd:flex-col kd:gap-2">
    <div class="kd:flex kd:flex-wrap kd:items-center kd:justify-between kd:gap-2">
      <div class="kd:flex kd:items-center kd:gap-2">
        <Button size="mini" variant="outline" :on-click="() => table.expandAll()">
          Buka Semua
        </Button>
        <Button size="mini" variant="outline" :on-click="() => table.collapseAll()">
          Tutup Semua
        </Button>
      </div>
      <span data-testid="table-tree-summary" class="kd:text-xs kd:text-foreground-muted">
        Baris Tampil: {{ table.state.visibleRows.length }} · Terbuka: {{ table.state.expandedIds.length }}
      </span>
    </div>

    <Table caption="Hierarki gudang regional dengan sub-rows dan sticky columns" :bordered="true">
      <TableHeader>
        <TableHeaderRow>
          <TableHeaderCell sticky="left" :bordered="true" v-bind="table.bindHeaderSort('name')">
            Wilayah / Hub
          </TableHeaderCell>
          <TableHeaderCell :bordered="true">Kode Hub</TableHeaderCell>
          <TableHeaderCell :bordered="true">Performa SLA</TableHeaderCell>
          <TableHeaderCell sticky="right" align="right" v-bind="table.bindHeaderSort('parcels')">
            Volume Harian
          </TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <TableBodyRow v-for="row in table.state.visibleRows" :key="row.id" v-bind="table.bindRow(row.id)">
          <TableExpandCell sticky="left" :bordered="true" v-bind="table.bindExpandTrigger(row.id)">
            <span :class="table.state.rowMeta[row.id] && table.state.rowMeta[row.id].hasChildren ? 'kd:font-semibold' : ''">{{ row.name }}</span>
          </TableExpandCell>
          <TableBodyCell :bordered="true" class-name="kd:font-mono kd:text-xs">
            {{ row.id }}
          </TableBodyCell>
          <TableBodyCell :bordered="true">
            <Badge :variant="table.state.rowMeta[row.id] && table.state.rowMeta[row.id].hasChildren ? 'primary' : 'secondary'">{{ row.sla }}</Badge>
          </TableBodyCell>
          <TableBodyCell sticky="right" align="right">
            <TableCellValue align="right">{{ row.parcelsText }}</TableCellValue>
          </TableBodyCell>
        </TableBodyRow>
      </TableBody>
    </Table>
  </div>
</template>

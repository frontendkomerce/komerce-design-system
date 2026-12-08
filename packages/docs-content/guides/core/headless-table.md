# Headless Table Controller (`useTable` & `createTableController`)

`@km-design-system/{react,vue3,svelte,vue2,angular}` menyediakan **Headless Table Controller** (`createTableController`), hook reaktif **`useTable`** (untuk React, Vue 3, dan Vue 2.7), serta fungsi-fungsi tabel dan virtualisasi murni (`getTableCellValue`, `sortTableRows`, `paginateTableRows`, `filterTableRows`, `computeTableRowSpans`, `getSelectionState`, `toggleSelection`, `handleTableContainerScroll`, `getVirtualWindow`, `isNearScrollBottom`) yang bekerja secara *plug-and-play* dengan keluarga komponen `Table` di **5 framework**.

::: tip Live Interactive Scenarios (5 Framework)
Uji langsung seluruh skenario interaktif tabel di runtime native masing-masing framework (tanpa `iframe`):
- [React 19 — Table & Headless Controller](/react/components/table)
- [Vue 3 — Table & Headless Controller](/vue3/components/table)
- [Vue 2.7 — Table & Headless Controller](/vue2/components/table)
- [Svelte 5 — Table & Headless Controller](/svelte/components/table)
- [Angular 14 — Table & Headless Controller](/angular/components/table)
:::

---

## Kapan Pakai Komponen Standar vs `useTable` / `createTableController` vs Pure Helpers?

| Level | Pendekatan | Simbol / Komponen | Kapan Digunakan |
| :--- | :--- | :--- | :--- |
| **Level 1 — Presentational** | Komponen `<Table*>` murni | `<Table>`, `<TableHeaderCell>`, `<TableBodyRow>`, `<TableEmpty>`, `<TableLoading>` | Data statis atau state tabel sudah dikelola penuh oleh router/server dan hanya butuh tampilan tabel konsisten. |
| **Level 2 — Headless + Binders** | `useTable` (React, Vue 3, Vue 2) / `createTableController` (Svelte, Angular) + `bind*` | `bindSearch`, `bindHeaderSort`, `bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`, `bindExpandTrigger`, `bindExpandableRow`, `bindPagination`, `bindVirtualScroll`, `bindInfiniteScroll` | Tabel interaktif dengan pencarian, filter multi-kriteria, tri-state sort (`Intl.Collator` / custom comparator), seleksi halaman aktif + bulk action, collapsible detail, tree `getSubRows`, merge `rowSpanKeys`, maupun virtual/infinite scroll. |
| **Level 3 — Pure Helpers / Custom UI** | Fungsi murni `core-table` & `core-virtual` atau `useTable` di atas markup kustom | `getTableCellValue`, `sortTableRows`, `filterTableRows`, `paginateTableRows`, `computeTableRowSpans`, `getSelectionState`, `toggleSelection`, `getVirtualWindow`, `isNearScrollBottom`, `handleTableContainerScroll` | Membangun tampilan daftar kartu (*card grid*), *kanban*, tabel *server-side* kustom, atau mengintegrasikan logika sorting/rowSpan/virtual window ke store eksternal (Redux, Pinia, NgRx, URL params). |

---

## 1. Arsitektur & Alur Data `createTableController`

Komponen `Table*` di Komerce Design System bersifat *composition-first* (stateless presentational elements). `createTableController` dan `useTable` mengelola seluruh siklus hidup state tabel tanpa memaksakan struktur kolom atau markup tertentu:

```mermaid
flowchart TD
  Source["Source Rows (rows / setRows / appendRows)"] --> Criteria["1. Multi-Criteria & Predicate Filter<br/>(filters / setFilter / clearFilters / filterFn)"]
  Criteria --> Search["2. Search & Sub-Row Match (filterTableRows + searchKeys + getSubRows)<br/>bindSearch() -> InputText"]
  Search --> Sort["3. Recursive Tri-State Sorting ('asc' -> 'desc' -> 'none')<br/>Intl.Collator + nested keyPath + comparators<br/>bindHeaderSort(key) -> TableHeaderCell"]
  Sort --> Mode{"Mode Tampilan?"}
  Mode -->|Paginasi Standar| Page["4a. Pagination Slice (paginateTableRows)<br/>bindPagination() -> Pagination"]
  Mode -->|Virtual / Infinite| Virt["4b. Virtual Window & Infinite Scroll<br/>(getVirtualWindow O(1)/O(log N) + isNearScrollBottom)<br/>bindVirtualScroll() / bindInfiniteScroll() -> Table & TableVirtualSpacer"]
  Page --> Flatten["5. Tree Flattening, RowSpan & Selection<br/>(rowMeta, computeTableRowSpans, getSelectionState O(1) Set)"]
  Virt --> Flatten
  Flatten --> Binders["Plug-and-Play Binders:<br/>bindHeaderCheckbox() · bindRow(id) · bindRowCheckbox(id)<br/>bindExpandTrigger(id) · bindExpandableRow(id, colSpan)"]
```

Fitur kunci:
- **Hook Reaktif `useTable` (React, Vue 3, Vue 2)**: Membungkus `createTableController` dengan `useSyncExternalStore` (React), `shallowRef` + `onScopeDispose` (Vue 3), dan `Vue.observable` + `dispose()` (Vue 2) sehingga komponen otomatis me-render ulang saat snapshot berubah tanpa boilerplate `subscribe` manual.
- **Tri-State Sorting Berbasis `Intl.Collator` & Nested Key**: Klik pertama pada header kolom mengurutkan `asc`, klik kedua `desc`, dan klik ketiga mengembalikan ke urutan asli (`none`, ikon panah otomatis disembunyikan). Mendukung *nested key path* (mis. `'partner.name'`), *custom comparator* per kolom (`comparators`), penempatan `null`/`undefined` di akhir, dan pengurutan rekursif pada `getSubRows`.
- **Page-Scoped Checkbox, Indeterminate & Bulk Action**: `bindHeaderCheckbox()` menghitung apakah seluruh baris pada halaman aktif (`visibleIds`) terpilih (`checked: true`), sebagian terpilih (`indeterminate: true`), atau belum ada (`checked: false`) menggunakan `Set` lookup `O(1)`. `toggleAllVisible` hanya memengaruhi baris di halaman aktif, sedangkan `clearSelection()` membersihkan seluruh seleksi lintas halaman.
- **Collapsible Row Details & Hierarchical Tree (`getSubRows`)**: Mendukung baik panel detail (`TableExpandCell` + `TableExpandableRow`) maupun pohon sub-baris bertingkat (`getSubRows`, `defaultExpandAll`, `expandAll`, `collapseAll`, `rowMeta[id].depth`).
- **Auto-Reset Page & Scroll**: Mengubah query pencarian (`setQuery`), filter kriteria (`setFilter`/`clearFilters`), urutan kolom (`toggleSort`/`setSort`), atau ukuran halaman (`setPageSize`) otomatis mengembalikan `currentPage` ke `1` dan `scrollTop` ke `0`.

---

## 2. Contoh Penggunaan `useTable` & `createTableController` di 5 Framework

React, Vue 3, dan Vue 2.7 menyediakan hook **`useTable`** langsung dari root package `@km-design-system/{react,vue3,vue2}` (juga menerima instance `createTableController` jika dibuat di luar komponen). Svelte 5 dan Angular 14 menggunakan `createTableController` secara langsung:

::: code-group

```tsx [React]
import React from 'react';
import {
  useTable,
  Badge,
  Button,
  InputText,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableCheckboxHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableCheckboxBodyCell,
  TableCellValue,
  TableEmpty,
  Pagination,
} from '@km-design-system/react';

interface Order {
  id: string;
  customer: string;
  email: string;
  status: 'Completed' | 'Pending';
  amount: number;
}

const ORDERS: Order[] = [
  { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Completed', amount: 1450000 },
  { id: 'ORD-02', customer: 'Siti Aminah', email: 'siti@komship.id', status: 'Pending', amount: 820000 },
  { id: 'ORD-03', customer: 'Andi Wijaya', email: 'andi@kompack.id', status: 'Completed', amount: 2300000 },
];

export function OrdersTable() {
  const table = useTable({
    rows: ORDERS,
    getRowId: (row) => row.id,
    searchKeys: ['customer', 'email', 'id'],
    initialPageSize: 10,
  });

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <div className="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
        <InputText label="Cari Order" placeholder="Cari nama atau ID..." {...table.bindSearch()} />
        {table.selectedIds.length > 0 && (
          <div className="kd:flex kd:items-center kd:gap-2">
            <Badge variant="primary">{table.selectedIds.length} dipilih</Badge>
            <Button size="mini" variant="outline" onClick={() => table.clearSelection()}>
              Reset Pilihan
            </Button>
          </div>
        )}
      </div>

      <Table caption="Daftar Order Pelanggan">
        <TableHeader>
          <TableHeaderRow>
            <TableCheckboxHeaderCell {...table.bindHeaderCheckbox()} />
            <TableHeaderCell {...table.bindHeaderSort('customer')}>Customer</TableHeaderCell>
            <TableHeaderCell {...table.bindHeaderSort('status')}>Status</TableHeaderCell>
            <TableHeaderCell align="right" {...table.bindHeaderSort('amount')}>Amount</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {!table.isEmpty ? (
            table.visibleRows.map((row) => (
              <TableBodyRow key={row.id} {...table.bindRow(row.id)}>
                <TableCheckboxBodyCell {...table.bindRowCheckbox(row.id)} />
                <TableBodyCell>
                  <TableCellValue layout="stacked" secondaryText={row.email}>{row.customer}</TableCellValue>
                </TableBodyCell>
                <TableBodyCell>
                  <TableCellValue status={row.status === 'Completed' ? 'success' : 'warning'}>{row.status}</TableCellValue>
                </TableBodyCell>
                <TableBodyCell align="right">
                  <TableCellValue align="right">Rp {row.amount.toLocaleString('id-ID')}</TableCellValue>
                </TableBodyCell>
              </TableBodyRow>
            ))
          ) : (
            <TableEmpty
              colSpan={4}
              title="Order tidak ditemukan"
              description="Coba kata kunci pencarian lain."
              showCTA={true}
              ctaLabel="Reset Filter"
              onCtaClick={() => table.reset()}
            />
          )}
        </TableBody>
      </Table>

      <Pagination {...table.bindPagination()} />
    </div>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import {
  useTable,
  Badge,
  Button,
  InputText,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableCheckboxHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableCheckboxBodyCell,
  TableCellValue,
  TableEmpty,
  Pagination,
} from '@km-design-system/vue3';

const { state: snap, ...table } = useTable({
  rows: [
    { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', status: 'Completed', amount: 1450000 },
    { id: 'ORD-02', customer: 'Siti Aminah', email: 'siti@komship.id', status: 'Pending', amount: 820000 },
  ],
  getRowId: (row) => row.id,
  searchKeys: ['customer', 'email', 'id'],
  initialPageSize: 10,
});
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
      <InputText label="Cari Order" placeholder="Cari nama atau ID..." v-bind="table.bindSearch()" />
      <div v-if="snap.selectedIds.length > 0" class="kd:flex kd:items-center kd:gap-2">
        <Badge variant="primary">{{ snap.selectedIds.length }} dipilih</Badge>
        <Button size="mini" variant="outline" @click="table.clearSelection()">Reset Pilihan</Button>
      </div>
    </div>

    <Table caption="Daftar Order Pelanggan">
      <TableHeader>
        <TableHeaderRow>
          <TableCheckboxHeaderCell v-bind="table.bindHeaderCheckbox()" />
          <TableHeaderCell v-bind="table.bindHeaderSort('customer')">Customer</TableHeaderCell>
          <TableHeaderCell align="right" v-bind="table.bindHeaderSort('amount')">Amount</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <template v-if="!snap.isEmpty">
          <TableBodyRow v-for="row in snap.visibleRows" :key="row.id" v-bind="table.bindRow(row.id)">
            <TableCheckboxBodyCell v-bind="table.bindRowCheckbox(row.id)" />
            <TableBodyCell>
              <TableCellValue layout="stacked" :secondary-text="row.email">{{ row.customer }}</TableCellValue>
            </TableBodyCell>
            <TableBodyCell align="right">
              <TableCellValue align="right">Rp {{ row.amount.toLocaleString('id-ID') }}</TableCellValue>
            </TableBodyCell>
          </TableBodyRow>
        </template>
        <TableEmpty v-else :col-span="3" title="Order tidak ditemukan" :show-c-t-a="true" cta-label="Reset" @cta-click="table.reset()" />
      </TableBody>
    </Table>

    <Pagination v-bind="table.bindPagination()" />
  </div>
</template>
```

```vue [Vue 2]
<script>
import {
  useTable,
  Badge,
  Button,
  InputText,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableCheckboxHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableCheckboxBodyCell,
  TableCellValue,
  TableEmpty,
  Pagination,
} from '@km-design-system/vue2';

export default {
  components: {
    Badge, Button, InputText, Table, TableHeader, TableBody, TableHeaderRow, TableHeaderCell,
    TableCheckboxHeaderCell, TableBodyRow, TableBodyCell, TableCheckboxBodyCell, TableCellValue,
    TableEmpty, Pagination,
  },
  data() {
    const table = useTable({
      rows: [
        { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', amount: 1450000 },
        { id: 'ORD-02', customer: 'Siti Aminah', email: 'siti@komship.id', amount: 820000 },
      ],
      getRowId: (r) => r.id,
      searchKeys: ['customer', 'email', 'id'],
    });
    return { table };
  },
  beforeDestroy() {
    this.table.dispose();
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
      <InputText label="Cari Order" v-bind="table.bindSearch()" />
      <div v-if="table.state.selectedIds.length > 0" class="kd:flex kd:items-center kd:gap-2">
        <Badge variant="primary">{{ table.state.selectedIds.length }} dipilih</Badge>
        <Button size="mini" variant="outline" @click="() => table.clearSelection()">Reset Pilihan</Button>
      </div>
    </div>
    <Table caption="Daftar Order">
      <TableHeader>
        <TableHeaderRow>
          <TableCheckboxHeaderCell v-bind="table.bindHeaderCheckbox()" />
          <TableHeaderCell v-bind="table.bindHeaderSort('customer')">Customer</TableHeaderCell>
          <TableHeaderCell align="right" v-bind="table.bindHeaderSort('amount')">Amount</TableHeaderCell>
        </TableHeaderRow>
      </TableHeader>
      <TableBody>
        <template v-if="!table.state.isEmpty">
          <TableBodyRow v-for="row in table.state.visibleRows" :key="row.id" v-bind="table.bindRow(row.id)">
            <TableCheckboxBodyCell v-bind="table.bindRowCheckbox(row.id)" />
            <TableBodyCell><TableCellValue layout="stacked" :secondary-text="row.email">{{ row.customer }}</TableCellValue></TableBodyCell>
            <TableBodyCell align="right"><TableCellValue align="right">Rp {{ row.amount.toLocaleString('id-ID') }}</TableCellValue></TableBodyCell>
          </TableBodyRow>
        </template>
        <TableEmpty v-else :col-span="3" title="Order tidak ditemukan" :show-c-t-a="true" cta-label="Reset" :on-cta-click="() => table.reset()" />
      </TableBody>
    </Table>
    <Pagination v-bind="table.bindPagination()" />
  </div>
</template>
```

```svelte [Svelte]
<script lang="ts">
  import { onDestroy } from 'svelte';
  import {
    createTableController,
    Badge,
    Button,
    InputText,
    Table,
    TableHeader,
    TableBody,
    TableHeaderRow,
    TableHeaderCell,
    TableCheckboxHeaderCell,
    TableBodyRow,
    TableBodyCell,
    TableCheckboxBodyCell,
    TableCellValue,
    TableEmpty,
    Pagination,
  } from '@km-design-system/svelte';

  const table = createTableController({
    rows: [
      { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id', amount: 1450000 },
      { id: 'ORD-02', customer: 'Siti Aminah', email: 'siti@komship.id', amount: 820000 },
    ],
    getRowId: (row) => row.id,
    searchKeys: ['customer', 'email', 'id'],
  });

  let snap = $state(table.getState());
  const unsub = table.subscribe(() => { snap = table.getState(); });
  onDestroy(unsub);
</script>

<div class="kd:flex kd:flex-col kd:gap-4">
  <div class="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
    <InputText label="Cari Order" {...table.bindSearch()} />
    {#if snap.selectedIds.length > 0}
      <div class="kd:flex kd:items-center kd:gap-2">
        <Badge variant="primary">{snap.selectedIds.length} dipilih</Badge>
        <Button size="mini" variant="outline" onClick={() => table.clearSelection()}>Reset Pilihan</Button>
      </div>
    {/if}
  </div>
  <Table caption="Daftar Order">
    <TableHeader>
      <TableHeaderRow>
        <TableCheckboxHeaderCell {...table.bindHeaderCheckbox()} />
        <TableHeaderCell {...table.bindHeaderSort('customer')}>Customer</TableHeaderCell>
        <TableHeaderCell align="right" {...table.bindHeaderSort('amount')}>Amount</TableHeaderCell>
      </TableHeaderRow>
    </TableHeader>
    <TableBody>
      {#if !snap.isEmpty}
        {#each snap.visibleRows as row (row.id)}
          <TableBodyRow {...table.bindRow(row.id)}>
            <TableCheckboxBodyCell {...table.bindRowCheckbox(row.id)} />
            <TableBodyCell><TableCellValue layout="stacked" secondaryText={row.email}>{row.customer}</TableCellValue></TableBodyCell>
            <TableBodyCell align="right"><TableCellValue align="right">Rp {row.amount.toLocaleString('id-ID')}</TableCellValue></TableBodyCell>
          </TableBodyRow>
        {/each}
      {:else}
        <TableEmpty colSpan={3} title="Order tidak ditemukan" showCTA={true} ctaLabel="Reset" onCtaClick={() => table.reset()} />
      {/if}
    </TableBody>
  </Table>
  <Pagination {...table.bindPagination()} />
</div>
```

```ts [Angular]
import { Component, OnDestroy } from '@angular/core';
import { createTableController } from '@km-design-system/angular';

@Component({
  selector: 'app-orders-table',
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <div class="kd:flex kd:flex-wrap kd:items-end kd:justify-between kd:gap-2">
        <kd-input-text
          label="Cari Order"
          [value]="snap.query"
          (onValueChange)="table.setQuery($event)"
        ></kd-input-text>
        <div *ngIf="snap.selectedIds.length > 0" class="kd:flex kd:items-center kd:gap-2">
          <kd-badge variant="primary">{{ snap.selectedIds.length }} dipilih</kd-badge>
          <kd-button size="mini" variant="outline" (onClick)="table.clearSelection()">Reset Pilihan</kd-button>
        </div>
      </div>

      <kd-table caption="Daftar Order">
        <kd-table-header>
          <kd-table-header-row>
            <kd-table-checkbox-header-cell
              [checked]="snap.selectionState.checked"
              [indeterminate]="snap.selectionState.indeterminate"
              (onCheckedChange)="table.toggleAllVisible($event)"
            ></kd-table-checkbox-header-cell>
            <kd-table-header-cell
              [sortable]="true"
              [sortDirection]="snap.sortKey === 'customer' ? snap.sortDirection : 'none'"
              (onSort)="table.toggleSort('customer')"
            >Customer</kd-table-header-cell>
          </kd-table-header-row>
        </kd-table-header>
        <kd-table-body>
          <kd-table-body-row
            *ngFor="let row of snap.visibleRows"
            [selected]="snap.selectedIds.includes(row.id)"
          >
            <kd-table-checkbox-body-cell
              [checked]="snap.selectedIds.includes(row.id)"
              (onCheckedChange)="table.toggleRow(row.id, $event)"
            ></kd-table-checkbox-body-cell>
            <kd-table-body-cell>
              <kd-table-cell-value layout="stacked" [secondaryText]="row.email">{{ row.customer }}</kd-table-cell-value>
            </kd-table-body-cell>
          </kd-table-body-row>
        </kd-table-body>
      </kd-table>

      <kd-pagination
        [currentPage]="snap.currentPage"
        [totalPages]="snap.totalPages"
        (onPageChange)="table.setPage($event)"
      ></kd-pagination>
    </div>
  `,
})
export class OrdersTableComponent implements OnDestroy {
  table = createTableController({
    rows: [
      { id: 'ORD-01', customer: 'Budi Santoso', email: 'budi@komerce.id' },
      { id: 'ORD-02', customer: 'Siti Aminah', email: 'siti@komship.id' },
    ],
    getRowId: (r) => r.id,
  });
  snap = this.table.getState();
  private unsub = this.table.subscribe(() => {
    this.snap = this.table.getState();
  });

  ngOnDestroy() {
    this.unsub();
  }
}
```

:::

---

## 3. Fitur Lanjutan: Tree `getSubRows`, Collapsible Details, Multi-Criteria Filter, RowSpan, Sticky Column & Virtual/Infinite Scroll

### A. Hierarchical Tree Sub-Rows (`getSubRows` & `rowMeta`) dan Collapsible Row Details (`TableExpandCell` & `TableExpandableRow`)

`createTableController` dan `useTable` mendukung dua pola ekspansi baris sekaligus:
1. **Collapsible Row Details (`TableExpandCell` + `TableExpandableRow`)**: Baris induk memiliki tombol chevron (`bindExpandTrigger(id)`) yang membuka panel detail penuh di bawahnya (`bindExpandableRow(id, colSpan)`).
2. **Hierarchical Tree Sub-Rows (`getSubRows`)**: Ketika `getSubRows: (row) => row.children` diberikan, controller secara otomatis meratakan (*flatten*) sub-baris yang sedang terbuka ke dalam `visibleRows`, mengisi `rowMeta[id]` (`{ id, depth, hasChildren, isExpanded, parentId }`), mengurutkan sub-baris secara rekursif saat kolom di-sort, mempertahankan baris induk ketika anak cocok dengan pencarian `query`, dan meneruskan `depth` serta `expandable: meta.hasChildren` lewat `bindExpandTrigger(id)` sehingga `<TableExpandCell>` otomatis memberikan indentasi `depth * 20px`:

```tsx
import React from 'react';
import {
  useTable,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableHeaderRow,
  TableHeaderCell,
  TableBodyRow,
  TableBodyCell,
  TableExpandCell,
} from '@km-design-system/react';

interface RegionNode {
  id: string;
  name: string;
  warehouses: number;
  children?: RegionNode[];
}

const REGIONS: RegionNode[] = [
  {
    id: 'REG-JAWABARAT',
    name: 'Jawa Barat',
    warehouses: 14,
    children: [
      { id: 'REG-BDG', name: 'Hub Bandung Raya', warehouses: 9 },
      { id: 'REG-BKS', name: 'Hub Bekasi & Cikarang', warehouses: 5 },
    ],
  },
  {
    id: 'REG-JAWATIMUR',
    name: 'Jawa Timur',
    warehouses: 11,
    children: [
      { id: 'REG-SBY', name: 'Hub Surabaya', warehouses: 7 },
      { id: 'REG-MLG', name: 'Hub Malang', warehouses: 4 },
    ],
  },
];

export function WarehouseTreeTable() {
  const table = useTable({
    rows: REGIONS,
    getRowId: (r) => r.id,
    getSubRows: (r) => r.children,
    defaultExpandAll: true,
  });

  return (
    <div className="kd:flex kd:flex-col kd:gap-2">
      <div className="kd:flex kd:gap-2">
        <Button size="mini" variant="outline" onClick={() => table.expandAll()}>Buka Semua</Button>
        <Button size="mini" variant="outline" onClick={() => table.collapseAll()}>Tutup Semua</Button>
      </div>
      <Table caption="Hierarki Gudang Regional">
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell {...table.bindHeaderSort('name')}>Wilayah / Hub</TableHeaderCell>
            <TableHeaderCell align="right" {...table.bindHeaderSort('warehouses')}>Jumlah Gudang</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {table.visibleRows.map((row) => (
            <TableBodyRow key={row.id} {...table.bindRow(row.id)}>
              <TableExpandCell {...table.bindExpandTrigger(row.id)}>
                <span className={table.rowMeta[row.id]?.hasChildren ? 'kd:font-semibold' : ''}>{row.name}</span>
              </TableExpandCell>
              <TableBodyCell align="right">{row.warehouses}</TableBodyCell>
            </TableBodyRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

### B. Multi-Criteria Filter (`initialFilters`, `setFilter`, `clearFilters`, `filterFn`) & Custom Comparators (`comparators`)

Selain pencarian teks `setQuery`, Anda dapat memfilter berdasarkan kriteria kolom (`setFilter(key, value)`, nilai `'all'` atau `''` otomatis menghapus filter kunci tersebut), predikat kustom `filterFn`, serta menyediakan comparator khusus per kolom:

```ts
const table = createTableController({
  rows: shipments,
  getRowId: (r) => r.id,
  // Nested key path didukung di searchKeys, sortKey, maupun rowSpanKeys
  searchKeys: ['id', 'partner.name', 'courier'],
  initialFilters: { status: 'Dikirim' },
  filterFn: (row) => row.weightKg > 0,
  comparators: {
    // Urutkan prioritas bisnis khusus: 'Express' < 'Reguler' < 'Cargo'
    serviceTier: (a, b) => a.tierRank - b.tierRank,
  },
});

// Mengubah filter kriteria (otomatis reset ke halaman 1):
table.setFilter('status', 'Selesai');
table.setFilter('status', 'all'); // hapus filter 'status'
table.clearFilters();             // hapus seluruh filter kriteria
```

### C. Merge Cell & Hierarchical RowSpan (`colSpan`, `rowSpan`, `rowSpanKeys`, `getCellRowSpan`) & Sticky Columns (`sticky="left" | "right"`)

Seluruh komponen sel (`TableHeaderCell`, `TableBodyCell`, `TableCheckboxHeaderCell`, `TableCheckboxBodyCell`, `TableNoHeaderCell`, `TableNoBodyCell`, `TableExpandCell`) mendukung prop `colSpan` dan `rowSpan`, serta `bordered` dan `sticky: 'left' | 'right'` pada sel header/body.
Untuk menggabungkan baris berurutan yang bernilai sama secara otomatis dengan menghormati hierarki kolom kiri-ke-kanan:

```tsx
const table = useTable({
  rows: invoiceRows,
  rowSpanKeys: ['partnerName', 'courierName'],
});

// Di dalam loop table.visibleRows.map((row, rowIndex) => ...):
const partnerSpan = table.getCellRowSpan(rowIndex, 'partnerName');
// Jika partnerSpan > 0 -> render <TableBodyCell rowSpan={partnerSpan} bordered>{row.partnerName}</TableBodyCell>
// Jika partnerSpan === 0 -> sel tertutup oleh anchor di atasnya (jangan dirender ke DOM)
```

Untuk tabel lebar dengan scroll horizontal, tambahkan `sticky="left"` pada kolom identitas pertama dan `sticky="right"` pada kolom aksi/total terakhir di `<TableHeaderCell>` maupun `<TableBodyCell>`.

### D. Native Table Virtual Scroll (`TableVirtualSpacer`, `bindVirtualScroll`, Dynamic `itemHeights`) & Infinite Scroll (`bindInfiniteScroll`, `appendRows`)

```tsx
const vTable = useTable({
  rows: largeDataset,
  virtual: {
    enabled: true,
    itemHeight: 44,
    // Opsional: tinggi baris dinamis per indeks (array atau fungsi, dicari dengan binary search O(log N))
    // itemHeights: (index) => (index % 5 === 0 ? 68 : 44),
    containerHeight: 320,
    overscan: 3,
  },
  infinite: {
    enabled: true,
    hasMore: true,
    threshold: 64,
    onLoadMore: async () => {
      const nextBatch = await fetchNextPage();
      vTable.appendRows(nextBatch.items, { hasMore: nextBatch.hasMore, dedupe: true });
    },
  },
});

// Render di dalam <Table {...vTable.bindVirtualScroll()} ariaRowCount={vTable.visibleRows.length}>:
// <TableBody>
//   <TableVirtualSpacer colSpan={4} height={vTable.virtualWindow.paddingTop} />
//   {vTable.virtualRows.map((row, i) => (
//     <TableBodyRow key={row.id} ariaRowIndex={vTable.virtualWindow.startIndex + i + 1}>...</TableBodyRow>
//   ))}
//   <TableVirtualSpacer colSpan={4} height={vTable.virtualWindow.paddingBottom} />
// </TableBody>
```

### E. State Loading (`TableLoading`), Empty State (`TableEmpty`), & Bulk Action (`clearSelection`)

Saat data sedang diambil dari jaringan, render `<TableLoading colSpan={5} label="Memuat data pesanan..." />` di dalam `<TableBody>` (menyediakan baris skeleton dengan `role="status"` dan `aria-live="polite"`). Saat `table.isEmpty` bernilai `true`, render `<TableEmpty colSpan={5} title="Data tidak ditemukan" showCTA ctaLabel="Reset Filter" onCtaClick={() => table.reset()} />`.

---

## 4. API Reference (`createTableController` & `useTable`)

### `TableControllerOptions<T>`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `rows` / `data` | `T[]` | `[]` | Array data sumber untuk tabel (`rows` diprioritaskan, `data` sebagai alias). |
| `getRowId` | `(row: T, index: number) => string` | `row.id !== undefined ? String(row.id) : String(index)` | Fungsi penentu ID unik per baris untuk seleksi, ekspansi, dan deduplikasi `appendRows`. |
| `getSubRows` | `(row: T) => T[] \| undefined` | `undefined` | Fungsi pengambil sub-baris anak untuk tabel pohon hierarkis (*tree table*). |
| `searchKeys` | `Array<keyof T>` | `Object.keys(row)` | Daftar key properti objek (mendukung *nested path* seperti `'partner.name'`) yang dicocokkan saat pencarian `setQuery`. |
| `initialQuery` | `string` | `''` | Kata kunci pencarian awal. |
| `initialFilters` | `Record<string, string>` | `{}` | Peta filter kriteria kolom awal (mis. `{ status: 'Selesai' }`). |
| `filterFn` | `(row: T) => boolean` | `undefined` | Fungsi predikat filter tambahan untuk setiap baris. |
| `initialSortKey` | `keyof T \| string` | `''` | Key kolom yang diurutkan pada saat inisialisasi. |
| `initialSortDirection` | `TableSortDirection` (`'asc' \| 'desc' \| 'none'`) | `'none'` | Arah urutan awal. |
| `comparators` | `Record<string, TableComparator<T>>` | `undefined` | Peta fungsi pembanding kustom `(a: T, b: T) => number` per key kolom. |
| `initialPage` | `number` | `1` | Halaman aktif awal (1-indexed). |
| `initialPageSize` | `number` | `10` | Jumlah baris per halaman. |
| `initialSelectedIds` | `string[]` | `[]` | Daftar ID baris yang terpilih pada saat inisialisasi. |
| `initialExpandedIds` | `string[]` | `[]` | Daftar ID baris yang terbuka (*expanded*) pada saat inisialisasi. |
| `defaultExpandAll` | `boolean` | `false` | Jika `true`, membuka seluruh baris yang memiliki detail/sub-rows pada saat inisialisasi dan `reset()`. |
| `rowSpanKeys` | `Array<keyof T \| string>` | `undefined` | Daftar key kolom secara berurutan (kiri-ke-kanan) yang dihitung matriks `rowSpan` otomatisnya. |
| `virtual` | `TableVirtualConfig` | `undefined` | Konfigurasi virtual scroll `{ enabled?: boolean; itemHeight?: number; itemHeights?: ReadonlyArray<number> \| ((index: number) => number); containerHeight?: number; overscan?: number }`. |
| `infinite` | `TableInfiniteConfig` | `undefined` | Konfigurasi infinite scroll `{ enabled?: boolean; hasMore?: boolean; threshold?: number; onLoadMore?: () => void \| Promise<void> }`. |

### Properti `TableSnapshot<T>` (`table.getState()` / `useTable().state`)

| Property | Type | Description |
| :--- | :--- | :--- |
| `rows` / `visibleRows` | `T[]` | Baris yang tampil pada halaman aktif (sudah difilter, diurutkan, dipaginasi, dan diratakan sub-barisnya jika `getSubRows` aktif). |
| `virtualRows` | `T[]` | Irisan `visibleRows` di dalam window virtual (`startIndex..endIndex`) saat `virtual.enabled: true`; sama dengan `visibleRows` jika virtual nonaktif. |
| `allRows` | `T[]` | Seluruh baris sumber (`sourceRows`) sebelum filter dan pencarian. |
| `filteredRows` | `T[]` | Baris setelah melewati `filters`, `filterFn`, dan `filterTableRows(query)`. |
| `sortedRows` | `T[]` | Baris setelah melewati pengurutan `sortTableRows` / `sortRecursive`. |
| `visibleIds` | `string[]` | Daftar ID unik dari setiap baris di `visibleRows`. |
| `rowMeta` | `Record<string, TableRowMeta>` | Metadata hierarki per ID baris `{ id: string; depth: number; hasChildren: boolean; isExpanded: boolean; parentId?: string }`. |
| `rowSpans` | `Record<string, number[]>` | Matriks hasil `computeTableRowSpans(visibleRows, rowSpanKeys)` untuk setiap key di `rowSpanKeys`. |
| `virtualWindow` | `VirtualWindowResult` | Geometri virtual scroll `{ startIndex, endIndex, virtualItems, paddingTop, paddingBottom, totalHeight, clampedScrollTop }`. |
| `scrollTop` | `number` | Posisi scroll vertikal saat ini yang sudah di-clamp ke `[0, maxScroll]`. |
| `containerHeight` | `number` | Tinggi viewport kontainer tabel dalam piksel (default `400`). |
| `hasMore` | `boolean` | Menandakan apakah masih ada batch data berikutnya untuk infinite scroll. |
| `isLoadingMore` | `boolean` | Menandakan apakah `triggerLoadMore()` sedang berjalan. |
| `query` | `string` | Kata kunci pencarian aktif. |
| `filters` | `Record<string, string>` | Salinan peta filter kriteria aktif. |
| `sortKey` | `string` | Key kolom yang sedang diurutkan (`''` jika `sortDirection === 'none'`). |
| `sortDirection` | `TableSortDirection` | Arah urutan aktif (`'asc' \| 'desc' \| 'none'`). |
| `page` / `currentPage` | `number` | Nomor halaman aktif saat ini (`1..totalPages`). |
| `pageSize` | `number` | Jumlah baris per halaman. |
| `totalPages` | `number` | Total halaman hasil paginasi (minimal `1`). |
| `totalItems` | `number` | Total item di `sortedRows` sebelum dipotong halaman. |
| `hasNext` / `hasPrev` | `boolean` | Apakah tersedia halaman berikutnya / sebelumnya. |
| `selectedIds` | `string[]` | Daftar seluruh ID baris yang sedang terpilih lintas halaman. |
| `expandedIds` | `string[]` | Daftar seluruh ID baris yang sedang terbuka (*expanded*). |
| `selectionState` | `SelectionState` | Status seleksi halaman aktif `{ checked: boolean; indeterminate: boolean; count: number }`. |
| `isEmpty` | `boolean` | Bernilai `true` jika `visibleRows.length === 0`. |

### Metode Controller & *Plug-and-Play Binders*

| Method | Signature | Description |
| :--- | :--- | :--- |
| `getState` / `getSnapshot` | `() => TableSnapshot<T>` | Mengembalikan snapshot memoized (`O(1)` saat tidak ada mutasi state); `getSnapshot` adalah alias seragam lintas `form`/`table`/`overlay` untuk `useSyncExternalStore`. |
| `subscribe` | `(listener: () => void) => () => void` | Mendaftarkan listener perubahan state tabel; mengembalikan fungsi `unsubscribe`. |
| `bindSearch` | `() => { value: string; onValueChange: (q: string) => void }` | Props siap pakai untuk `<InputText />` pencarian. |
| `bindHeaderSort` | `(key: keyof T \| string) => { sortable: true; sortDirection: TableSortDirection; onSort: () => void }` | Props siap pakai untuk `<TableHeaderCell />` yang dapat diurutkan. |
| `bindHeaderCheckbox` | `() => { checked: boolean; indeterminate: boolean; onCheckedChange: (checked: boolean) => void }` | Props siap pakai untuk `<TableCheckboxHeaderCell />` (select/deselect seluruh baris di halaman aktif). |
| `bindRow` | `(id: string) => { selected: boolean; expanded: boolean }` | Props siap pakai untuk `<TableBodyRow />` (`O(1)` Set lookup). |
| `bindRowCheckbox` | `(id: string) => { checked: boolean; onCheckedChange: (checked: boolean) => void }` | Props siap pakai untuk `<TableCheckboxBodyCell />`. |
| `bindExpandTrigger` | `(id: string) => { expanded: boolean; expandable: boolean; depth: number; onToggle: () => void }` | Props siap pakai untuk `<TableExpandCell />` (tombol chevron collapsible row maupun indentasi tree sub-rows). |
| `bindExpandableRow` | `(id: string, colSpan?: number) => { expanded: boolean; colSpan: number }` | Props siap pakai untuk `<TableExpandableRow />` (default `colSpan = 5`). |
| `bindPagination` | `() => { currentPage: number; totalPages: number; onPageChange: (nextPage: number) => void }` | Props siap pakai untuk `<Pagination />`. |
| `bindVirtualScroll` | `() => { stickyHeader: true; maxHeight: string; onScroll: (event) => void }` | Props siap pakai untuk `<Table />` dengan virtual scrolling ribuan baris (sekaligus memicu `triggerLoadMore` jika `infinite.enabled: true`). |
| `bindInfiniteScroll` | `() => { reachEndThreshold: number; onReachEnd: () => void; onScroll: (event) => void }` | Props siap pakai untuk `<Table />` dengan infinite scroll (`onLoadMore` + `appendRows`). |
| `setRows` | `(nextRows: T[]) => void` | Mengganti data sumber tabel secara reaktif dan membersihkan ID seleksi/ekspansi yang tidak lagi valid (`retainValidIds`). |
| `appendRows` | `(nextRows: T[], opts?: { hasMore?: boolean; dedupe?: boolean }) => void` | Menambahkan batch baris baru untuk infinite scroll dengan deduplikasi ID `O(1)` (default `dedupe: true`) dan mematikan `isLoadingMore`. |
| `setQuery` | `(nextQuery: string) => void` | Mengubah query pencarian dan mereset `page = 1` & `scrollTop = 0`. |
| `setFilter` | `(key: keyof T \| string, value: string) => void` | Mengatur filter kriteria kolom (nilai `''` atau `'all'` menghapus filter key tersebut) dan mereset `page = 1` & `scrollTop = 0`. |
| `clearFilters` | `() => void` | Menghapus seluruh filter kriteria kolom dan mereset `page = 1` & `scrollTop = 0`. |
| `toggleSort` | `(key: keyof T \| string) => void` | Mengubah siklus urutan kolom (`asc` → `desc` → `none`) dan mereset `page = 1` & `scrollTop = 0`. |
| `setSort` | `(key: keyof T \| string, direction: TableSortDirection) => void` | Mengatur urutan kolom secara eksplisit dan mereset `page = 1` & `scrollTop = 0`. |
| `setPage` | `(nextPage: number) => void` | Berpindah ke nomor halaman tertentu (minimal `1`) dan mereset `scrollTop = 0`. |
| `setPageSize` | `(nextSize: number) => void` | Mengubah jumlah baris per halaman (minimal `1`) dan mereset `page = 1` & `scrollTop = 0`. |
| `toggleRow` | `(id: string, checked?: boolean) => void` | Memilih atau membatalkan pilihan satu baris berdasarkan `id`. |
| `toggleAllVisible` | `(checked: boolean) => void` | Memilih atau membatalkan pilihan seluruh baris pada halaman yang sedang tampil (`visibleIds`). |
| `clearSelection` | `() => void` | Mengosongkan seluruh `selectedIds` lintas halaman. |
| `isExpanded` | `(id: string) => boolean` | Memeriksa apakah baris `id` sedang dalam status terbuka (`expanded`). |
| `toggleExpand` | `(id: string, expanded?: boolean) => void` | Membuka atau menutup detail/sub-rows untuk baris `id`. |
| `expandAll` | `(ids?: string[]) => void` | Membuka seluruh baris yang dapat di-expand (atau daftar `ids` tertentu). |
| `collapseAll` | `() => void` | Menutup seluruh baris yang sedang terbuka. |
| `setScrollTop` | `(nextScrollTop: number) => void` | Memperbarui posisi `scrollTop` virtual window secara manual. |
| `setContainerHeight` | `(nextHeight: number) => void` | Memperbarui tinggi viewport `containerHeight` virtual window secara manual. |
| `setHasMore` | `(nextHasMore: boolean) => void` | Mengatur flag `hasMore` pada infinite scroll. |
| `setLoadingMore` | `(loading: boolean) => void` | Mengatur flag `isLoadingMore` secara manual. |
| `triggerLoadMore` | `() => void` | Memicu `infinite.onLoadMore()` jika `hasMore === true` dan tidak sedang `isLoadingMore` (otomatis menangani promise rejection). |
| `getCellRowSpan` | `(rowIndex: number, key: keyof T \| string) => number` | Mengembalikan nilai `rowSpan` otomatis (`>= 1` untuk sel induk/anchor, `0` untuk sel tertutup yang harus di-skip) berdasarkan `rowSpanKeys`. |
| `reset` | `() => void` | Mengembalikan `query`, `filters`, `sortKey`, `sortDirection`, `page`, `pageSize`, `selectedIds`, `expandedIds`, `scrollTop`, `hasMore`, dan `isLoadingMore` ke nilai awal `options`. |
| `dispose` | `() => void` | Membersihkan seluruh listener terdaftar dan melepas cache snapshot internal saat controller tidak lagi digunakan. |

---

## 5. Pure Functional Table & Virtualization Helpers (`core-table.ts` & `core-virtual.ts`)

Bagi aplikasi yang menggunakan state eksternal (seperti URL query params, Redux/Pinia, atau server-side pagination) maupun komponen virtual list kustom, seluruh fungsi murni di `core-table.ts` dan `core-virtual.ts` diekspor langsung dari `@km-design-system/{react,vue3,vue2,svelte,angular}`:

| Helper Function | Signature | Description |
| :--- | :--- | :--- |
| `getTableCellValue` | `<T>(row: T, keyPath: keyof T \| string) => unknown` | Mengambil nilai sel dari objek baris; mendukung properti langsung maupun *nested dot-path* (mis. `'partner.warehouse.city'`) dengan aman terhadap `null`/`undefined`. |
| `sortTableRows` | `<T>(rows: T[], sortKey: keyof T \| string, direction?: 'asc' \| 'desc', customComparator?: TableComparator<T>) => T[]` | Mengurutkan salinan array menggunakan singleton `Intl.Collator` (`{ numeric: true, sensitivity: 'base' }`), mendukung nested key path, custom comparator, dan penempatan `null`/`undefined` di akhir. |
| `filterTableRows` | `<T>(rows: T[], query: string, searchKeys?: Array<keyof T \| string>, getSubRows?: (row: T) => T[] \| undefined) => T[]` | Memfilter array objek secara *case-insensitive* terhadap `query` (mendukung nested key path lewat `getTableCellValue` serta pencocokan rekursif pada `getSubRows`). |
| `paginateTableRows` | `<T>(rows: T[], page?: number, pageSize?: number) => { data: T[]; totalPages: number; totalItems: number; currentPage: number; hasNext: boolean; hasPrev: boolean }` | Memotong array sesuai halaman dan menghitung metadata paginasi dengan batas aman (`1..totalPages`, `safePageSize = pageSize > 0 ? pageSize : 10`). |
| `computeTableRowSpans` | `<T>(rows: ReadonlyArray<T>, keys: ReadonlyArray<keyof T \| string>) => Record<string, number[]>` | Menghitung matriks `rowSpan` hierarkis (`>= 1` untuk baris anchor, `0` untuk sel yang di-merge ke atas). Kolom anak di sebelah kanan tidak pernah melintasi batas grup kolom induk di sebelah kirinya. |
| `getSelectionState` | `(ids: string[], selected: string[] \| ReadonlySet<string>) => SelectionState` | Menghitung `{ checked: boolean; indeterminate: boolean; count: number }` untuk sekumpulan ID baris yang tampil di layar (`O(1)` Set lookup). |
| `toggleSelection` | `(selected: string[], ids: string[], checked: boolean) => string[]` | Menambahkan atau menghapus satu/banyak ID dari daftar seleksi tanpa duplikasi (`Set`). |
| `handleTableContainerScroll` | `(event: unknown, onScroll?: (event: unknown) => void, onReachEnd?: () => void, reachEndThreshold?: number) => void` | Helper handler event `scroll` kontainer tabel yang meneruskan `onScroll(event)` dan memanggil `onReachEnd()` saat `isNearScrollBottom` terpenuhi (default threshold `64px`). |
| `getVirtualWindow` | `(options: VirtualWindowOptions) => VirtualWindowResult` | Menghitung window baris yang terlihat (`startIndex`, `endIndex`, `virtualItems`, `paddingTop`, `paddingBottom`, `totalHeight`, `clampedScrollTop`) untuk tinggi baris tetap (`O(1)`) maupun tinggi baris dinamis (`itemHeights` array/fungsi dengan binary search `O(log N)`). |
| `isNearScrollBottom` | `(metrics: ScrollBottomMetrics \| null \| undefined, threshold?: number) => boolean` | Mendeteksi apakah `scrollHeight - (scrollTop + clientHeight) <= threshold` (default `64px`) dengan validasi angka finite dan dimensi `> 0`. |

### Contoh Penggunaan Fungsi Murni (`getTableCellValue`, `computeTableRowSpans`, & `getVirtualWindow` Dinamis)

```ts
import {
  getTableCellValue,
  computeTableRowSpans,
  getVirtualWindow,
  isNearScrollBottom,
} from '@km-design-system/react'; // atau vue3, vue2, svelte, angular

// 1. Nested path access dengan getTableCellValue
const city = getTableCellValue({ partner: { address: { city: 'Bandung' } } }, 'partner.address.city');
// city -> 'Bandung'

// 2. Hierarchical rowSpan matrix dengan computeTableRowSpans
const rows = [
  { partner: 'Mitra Bandung', tier: 'Reguler', fee: 10000 },
  { partner: 'Mitra Bandung', tier: 'Reguler', fee: 12000 },
  { partner: 'Mitra Surabaya', tier: 'Reguler', fee: 15000 }, // tier sama tapi partner berubah -> tidak digabung!
];
const spans = computeTableRowSpans(rows, ['partner', 'tier']);
// spans.partner -> [2, 0, 1]
// spans.tier    -> [2, 0, 1] (baris ke-3 tidak digabung ke baris ke-2 karena grup induk 'partner' berganti)

// 3. Virtual window dengan tinggi baris dinamis (O(log N) binary search)
const win = getVirtualWindow({
  totalItems: 10000,
  itemHeight: 48,
  itemHeights: (index) => (index % 10 === 0 ? 72 : 48),
  containerHeight: 480,
  scrollTop: 2400,
  overscan: 3,
});
// win.startIndex, win.endIndex, win.virtualItems ([{ index, start, size, end }]), win.paddingTop, win.paddingBottom

// 4. Deteksi batas bawah scroll
const nearEnd = isNearScrollBottom({ scrollTop: 900, clientHeight: 300, scrollHeight: 1240 }, 64);
// nearEnd -> true (sisa 40px <= 64px)
```

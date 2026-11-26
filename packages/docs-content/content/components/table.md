---
title: Table
family: Tampilan Data
apg: https://www.w3.org/WAI/ARIA/apg/patterns/table/
order: 8
---

# Table & Headless Table Controller (`useTable` & `createTableController`)

Keluarga komponen `Table` (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHeaderRow`, `TableHeaderCell`, `TableBodyRow`, `TableBodyCell`, `TableCheckboxHeaderCell`, `TableCheckboxBodyCell`, `TableNoHeaderCell`, `TableNoBodyCell`, `TableExpandCell`, `TableExpandableRow`, `TableCellValue`, `TableEmpty`, `TableLoading`, dan `TableVirtualSpacer`) dirancang *composition-first* dan terintegrasi langsung dengan **Headless Table Controller (`useTable` & `createTableController`)** maupun fungsi murni (`getTableCellValue`, `sortTableRows`, `computeTableRowSpans`, `getVirtualWindow`, `isNearScrollBottom`) di 5 framework.

## 1. Seleksi & Pengurutan Dasar (`table/basic`)

Klik checkbox baris atau header untuk menyeleksi data (termasuk status *indeterminate*), dan klik header kolom *Pelanggan* untuk mengganti arah pengurutan (`asc` → `desc` → `none`). Saat `sortDirection === 'none'`, header tampil bersih tanpa ikon panah.

::scenario{id="table/basic" title="Seleksi & Pengurutan Dasar"}

## 2. Headless Table Controller: Search, Sort, Bulk Action (`clearSelection`), `TableLoading` & `TableEmpty` (`table/headless`)

Gunakan `useTable` (React, Vue 3, Vue 2) atau `createTableController` (Svelte, Angular) untuk mengelola state pencarian (`bindSearch`), pengurutan tri-state berbasis `Intl.Collator` (`bindHeaderSort`), seleksi halaman aktif (`bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`), aksi massal (`clearSelection`), state skeleton (`TableLoading`), tampilan kosong (`TableEmpty` + `reset()`), dan paginasi (`bindPagination`).

::scenario{id="table/headless" title="Headless Table Controller (useTable, clearSelection, TableLoading, TableEmpty & Pagination)"}

## 3. Collapsible Row Details (`table/collapsible`)

Gunakan `TableExpandCell` (`bindExpandTrigger(id)`) dan `TableExpandableRow` (`bindExpandableRow(id, colSpan)`) untuk membuka/menutup panel rincian di bawah baris induk (misalnya rincian bundling produk atau resi ekspedisi).

::scenario{id="table/collapsible" title="Collapsible Row Details (TableExpandCell & TableExpandableRow)"}

## 4. Hierarchical Tree Sub-Rows (`getSubRows`) & Sticky Left/Right Columns (`table/tree`)

Berikan opsi `getSubRows: (row) => row.children` pada `useTable` / `createTableController` untuk meratakan (*flatten*) struktur pohon bertingkat secara otomatis lengkap dengan indentasi `depth`, pengurutan rekursif, serta tombol `expandAll()` dan `collapseAll()`. Gunakan prop `sticky="left"` dan `sticky="right"` pada `TableHeaderCell` maupun `TableBodyCell` untuk mengunci kolom identitas di kiri dan metrik utama di kanan saat tabel di-scroll horizontal.

::scenario{id="table/tree" title="Hierarchical Tree Sub-Rows (getSubRows, expandAll/collapseAll) & Sticky Left/Right Columns"}

## 5. Merge Cell / Row (`colSpan`, `rowSpan` & `computeTableRowSpans`) (`table/span`)

Seluruh komponen sel mendukung prop `colSpan`, `rowSpan`, `bordered`, dan `sticky: 'left' | 'right'`. Untuk menggabungkan baris berurutan yang bernilai sama secara otomatis (menghormati hierarki kolom kiri-ke-kanan), gunakan `computeTableRowSpans(rows, ['partner'])` atau opsi `rowSpanKeys` + `table.getCellRowSpan(rowIndex, key)` di `createTableController`.

::scenario{id="table/span" title="Multi-Row Header, RowSpan Otomatis & Merged Footer (colSpan / rowSpan)"}

## 6. Virtual Scroll & Infinite Scroll (`table/virtual`)

Untuk dataset ribuan baris, aktifkan `virtual: { enabled: true, itemHeight, containerHeight }` dan `infinite: { enabled: true, hasMore, onLoadMore }` pada `createTableController`. Render `<TableVirtualSpacer>` untuk `paddingTop` dan `paddingBottom` di dalam `<TableBody>` sehingga hanya baris di dalam *viewport* (`snap.virtualRows`) yang dirender ke DOM sementara lebar kolom `<table>` tetap presisi dan `<thead>` tetap *sticky*.

::scenario{id="table/virtual" title="Virtual Scroll (TableVirtualSpacer) & Infinite Scroll (appendRows)"}

## Referensi API (`Table`)

::api{component="Table"}

## Referensi API (`TableHeaderCell`)

::api{component="TableHeaderCell"}

## Referensi API (`TableBodyRow`)

::api{component="TableBodyRow"}

## Referensi API (`TableBodyCell`)

::api{component="TableBodyCell"}

## Referensi API (`TableExpandCell`)

::api{component="TableExpandCell"}

## Referensi API (`TableExpandableRow`)

::api{component="TableExpandableRow"}

## Referensi API (`TableCheckboxHeaderCell`)

::api{component="TableCheckboxHeaderCell"}

## Referensi API (`TableCheckboxBodyCell`)

::api{component="TableCheckboxBodyCell"}

## Referensi API (`TableNoHeaderCell`)

::api{component="TableNoHeaderCell"}

## Referensi API (`TableNoBodyCell`)

::api{component="TableNoBodyCell"}

## Referensi API (`TableCellValue`)

::api{component="TableCellValue"}

## Referensi API (`TableHeader`)

::api{component="TableHeader"}

## Referensi API (`TableBody`)

::api{component="TableBody"}

## Referensi API (`TableFooter`)

::api{component="TableFooter"}

## Referensi API (`TableHeaderRow`)

::api{component="TableHeaderRow"}

## Referensi API (`TableEmpty`)

::api{component="TableEmpty"}

## Referensi API (`TableLoading`)

::api{component="TableLoading"}

## Referensi API (`TableVirtualSpacer`)

::api{component="TableVirtualSpacer"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="table"}

## Status Verifikasi E2E

::status{component="table"}

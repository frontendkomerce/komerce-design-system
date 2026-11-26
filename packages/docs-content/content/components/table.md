---
title: Table
family: Tampilan Data
apg: https://www.w3.org/WAI/ARIA/apg/patterns/table/
order: 8
---

# Table & Headless Table Controller (`useTable` & `createTableController`)

Keluarga komponen `Table` (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHeaderRow`, `TableHeaderCell`, `TableBodyRow`, `TableBodyCell`, `TableCheckboxHeaderCell`, `TableCheckboxBodyCell`, `TableNoHeaderCell`, `TableNoBodyCell`, `TableExpandCell`, `TableExpandableRow`, `TableCellValue`, `TableEmpty`, `TableLoading`, dan `TableVirtualSpacer`) dirancang *composition-first* (stateless presentational elements) dan terintegrasi langsung dengan **Headless Table Controller (`useTable` & `createTableController`)** maupun fungsi murni (`getTableCellValue`, `sortTableRows`, `filterTableRows`, `paginateTableRows`, `computeTableRowSpans`, `getSelectionState`, `toggleSelection`, `handleTableContainerScroll`, `getVirtualWindow`, `isNearScrollBottom`) di 5 framework.

| Level | Pendekatan | Simbol Utama | Kapan Digunakan |
| :--- | :--- | :--- | :--- |
| **Level 1 — Presentational** | Komponen `<Table*>` + state eksternal / `sortTableRows` | `<Table>`, `<TableHeaderCell>`, `<TableBodyRow>`, `sortTableRows` | Tabel statis, tabel sederhana tanpa paginasi, atau tabel **Server-Side** yang state query/sort/page-nya dikendalikan penuh oleh URL router & API backend. |
| **Level 2 — Headless Controller + Binders** | `useTable` (React, Vue 3, Vue 2) / `createTableController` (Svelte, Angular) + `bind*()` | `bindSearch`, `bindHeaderSort`, `bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`, `bindExpandTrigger`, `bindExpandableRow`, `bindPagination`, `bindVirtualScroll`, `bindInfiniteScroll` | Tabel interaktif kaya fitur: pencarian *case-insensitive*, filter multi-kriteria, tri-state sorting, seleksi lintas halaman + bulk action, collapsible detail, tree `getSubRows`, merge `rowSpanKeys`, serta virtual & infinite scroll. |
| **Level 3 — Pure Functional Helpers** | Fungsi murni `core-table.ts` & `core-virtual.ts` | `getTableCellValue`, `sortTableRows`, `filterTableRows`, `paginateTableRows`, `computeTableRowSpans`, `getSelectionState`, `toggleSelection`, `getVirtualWindow`, `isNearScrollBottom` | Mengintegrasikan perhitungan matriks `rowSpan`, window virtualisasi `O(1)`/`O(log N)`, atau seleksi ke global store eksternal (Redux, Pinia, NgRx) maupun tampilan non-tabel (*card grid* / *custom list*). |

## 1. Seleksi & Pengurutan Dasar (`table/basic`)

Skenario Level 1 tanpa controller: klik checkbox baris atau header untuk menyeleksi data (termasuk status *indeterminate*), dan klik header kolom *Pelanggan* untuk mengganti arah pengurutan (`asc` → `desc` → `none`). Saat `sortDirection === 'none'`, header tampil bersih tanpa ikon panah.

::scenario{id="table/basic" title="Seleksi & Pengurutan Dasar"}

## 2. Headless Table Controller: Search, Sort, Bulk Action (`clearSelection`), `TableLoading` & `TableEmpty` (`table/headless`)

Gunakan `useTable` (React, Vue 3, Vue 2) atau `createTableController` (Svelte, Angular) untuk mengelola state pencarian (`bindSearch`), pengurutan tri-state berbasis `Intl.Collator` (`bindHeaderSort`), seleksi halaman aktif (`bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`), aksi massal (`clearSelection`), state skeleton (`TableLoading`), tampilan kosong (`TableEmpty` + `reset()`), dan paginasi (`bindPagination`). Perhatikan pola kolom **Total**: `bindHeaderSort('amount')` mengurutkan nilai numerik mentah (`amount: 450000`), sedangkan sel merender teks terformat (`amountText: 'Rp 450.000'`).

::scenario{id="table/headless" title="Headless Table Controller (useTable, clearSelection, TableLoading, TableEmpty & Pagination)"}

## 3. Collapsible Row Details (`table/collapsible`)

Gunakan `TableExpandCell` (`bindExpandTrigger(id)`) dan `TableExpandableRow` (`bindExpandableRow(id, colSpan)`) untuk membuka/menutup panel rincian di bawah baris induk (misalnya rincian bundling produk atau histori resi ekspedisi). Argumen ke-2 `bindExpandableRow(id, 5)` menyesuaikan `colSpan` dengan jumlah total kolom tabel (`5` kolom).

::scenario{id="table/collapsible" title="Collapsible Row Details (TableExpandCell & TableExpandableRow)"}

## 4. Hierarchical Tree Sub-Rows (`getSubRows`) & Sticky Left/Right Columns (`table/tree`)

Berikan opsi `getSubRows: (row) => row.children` pada `useTable` / `createTableController` untuk meratakan (*flatten*) struktur pohon bertingkat secara otomatis lengkap dengan indentasi `depth * 20px` di dalam `<TableExpandCell>`, pengurutan rekursif di setiap level pohon, serta tombol `expandAll()` dan `collapseAll()`. Prop `sticky="left" bordered` dipasang langsung pada **kolom pertama** (*Wilayah / Hub* — baik di `<TableHeaderCell>` maupun `<TableExpandCell>`) untuk mengunci kolom identitas di kiri, sedangkan `sticky="right"` dipasang pada **kolom terakhir** (*Volume Harian*).

::scenario{id="table/tree" title="Hierarchical Tree Sub-Rows (getSubRows, expandAll/collapseAll) & Sticky Left/Right Columns"}

## 5. Merge Cell / Row (`colSpan`, `rowSpan` & `computeTableRowSpans`) (`table/span`)

Seluruh komponen sel mendukung prop `colSpan`, `rowSpan`, `bordered`, dan `sticky: 'left' | 'right'`. Untuk menggabungkan baris berurutan yang bernilai sama secara otomatis (menghormati hierarki kolom kiri-ke-kanan), gunakan `computeTableRowSpans(rows, ['partner'])` atau opsi `rowSpanKeys` + `table.getCellRowSpan(rowIndex, key)` di `useTable` / `createTableController`.

::scenario{id="table/span" title="Multi-Row Header, RowSpan Otomatis & Merged Footer (colSpan / rowSpan)"}

## 6. Virtual Scroll & Infinite Scroll (`table/virtual`)

Untuk dataset ribuan baris, aktifkan `virtual: { enabled: true, itemHeight: 33, containerHeight: 220 }` dan `infinite: { enabled: true, hasMore: true, onLoadMore }`. Skenario ini juga mendemonstrasikan cara membuat instance `const ctrl = createTableController(...)` terlebih dahulu (ketika callback `onLoadMore` membutuhkan referensi `ctrl`) lalu membungkusnya dengan `useTable(ctrl)` di React, Vue 3, dan Vue 2. Saat `hasMore` masih `true` (total akhir dataset belum diketahui), `ariaRowCount` diisi `-1` sesuai spesifikasi WAI-ARIA 1.2.

::scenario{id="table/virtual" title="Virtual Scroll (TableVirtualSpacer) & Infinite Scroll (appendRows)"}

---

## Referensi API Headless Controller (`useTable` & `createTableController`)

### 1. Opsi Konfigurasi (`TableControllerOptions<T>`)

`useTable<T>(optionsOrController)` (React, Vue 3, Vue 2) dan `createTableController<T>(options)` (semua 5 framework) menerima objek konfigurasi berikut:

| Opsi | Tipe | Default | Deskripsi |
| :--- | :--- | :--- | :--- |
| `rows` / `data` | `T[]` | `[]` | Array data sumber untuk tabel (`rows` diprioritaskan; `data` tersedia sebagai alias). |
| `getRowId` | `(row: T, index: number) => string` | `row.id !== undefined ? String(row.id) : String(index)` | Fungsi penentu ID unik per baris untuk seleksi checkbox, ekspansi baris, dan deduplikasi `appendRows`. |
| `getSubRows` | `(row: T) => T[] \| undefined` | `undefined` | Fungsi pengambil sub-baris anak untuk tabel pohon hierarkis (*tree table*). Ketika diisi, sub-baris yang induknya terbuka (*expanded*) otomatis di-flatten ke `visibleRows`. |
| `searchKeys` | `Array<keyof T \| string>` | `Object.keys(row)` | Daftar key properti objek yang dicocokkan saat pencarian `setQuery`. Mendukung properti langsung maupun *nested dot-path* (mis. `'partner.warehouse.city'`). |
| `initialQuery` | `string` | `''` | Kata kunci pencarian awal. |
| `initialFilters` | `Record<string, string>` | `{}` | Peta filter kriteria kolom awal (mis. `{ status: 'Selesai', courier: 'JNE' }`). |
| `filterFn` | `(row: T) => boolean` | `undefined` | Fungsi predikat filter kustom tambahan untuk setiap baris sumber. |
| `initialSortKey` | `keyof T \| string` | `''` | Key kolom yang diurutkan pada saat inisialisasi. |
| `initialSortDirection` | `'asc' \| 'desc' \| 'none'` | `'none'` | Arah urutan awal. |
| `comparators` | `Record<string, (a: T, b: T) => number>` | `undefined` | Peta fungsi comparator kustom per key kolom (untuk menggantikan `Intl.Collator` default pada kolom tertentu, mis. urutan prioritas bisnis atau tanggal kompleks). |
| `initialPage` | `number` | `1` | Nomor halaman aktif awal (1-indexed). |
| `initialPageSize` | `number` | `10` | Jumlah baris per halaman pada mode paginasi. |
| `initialSelectedIds` | `string[]` | `[]` | Daftar ID baris yang terpilih pada saat inisialisasi (dan dipulihkan saat `reset()`). |
| `initialExpandedIds` | `string[]` | `[]` | Daftar ID baris yang terbuka (*expanded*) pada saat inisialisasi. |
| `defaultExpandAll` | `boolean` | `false` | Jika `true`, membuka seluruh baris yang memiliki detail/sub-rows pada saat inisialisasi dan saat `reset()` dipanggil. |
| `rowSpanKeys` | `Array<keyof T \| string>` | `undefined` | Daftar key kolom secara berurutan (kiri-ke-kanan) yang dihitung matriks `rowSpan` otomatisnya pada `visibleRows`. |
| `virtual` | `TableVirtualConfig` | `undefined` | Konfigurasi virtual scroll: `{ enabled?: boolean; itemHeight?: number; itemHeights?: ReadonlyArray<number> \| ((index: number) => number); containerHeight?: number; overscan?: number }`. |
| `infinite` | `TableInfiniteConfig` | `undefined` | Konfigurasi infinite scroll: `{ enabled?: boolean; hasMore?: boolean; threshold?: number; onLoadMore?: () => void \| Promise<void> }`. |

### 2. State Snapshot (`TableSnapshot<T>` dari `useTable()` / `table.getState()`)

Di **React**, seluruh properti snapshot di bawah ini dapat diakses langsung pada objek hasil `const table = useTable(...)` (mis. `table.visibleRows`, `table.selectedIds`, maupun `table.state.visibleRows`). Di **Vue 3**, `const { state: snap, ...table } = useTable(...)` mengembalikan `shallowRef<TableSnapshot<T>>`. Di **Vue 2**, `table.state` adalah objek `Vue.observable`. Di **Svelte & Angular**, `table.getState()` mengembalikan snapshot yang di-memoize (`O(1)` bila tidak ada mutasi):

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `visibleRows` (`rows`) | `T[]` | Baris yang tampil pada halaman aktif (sudah melewati filter kriteria, `filterFn`, pencarian `query`, pengurutan, pemotongan halaman, serta perataan sub-baris `getSubRows` yang sedang terbuka). |
| `virtualRows` | `T[]` | Irisan `visibleRows.slice(virtualWindow.startIndex, virtualWindow.endIndex)` saat `virtual.enabled: true`. Bernilai sama dengan `visibleRows` bila virtual scroll nonaktif. |
| `allRows` | `T[]` | Seluruh baris sumber (`sourceRows`) sebelum difilter atau dicari. |
| `filteredRows` | `T[]` | Seluruh baris yang lolos filter kriteria (`filters`), `filterFn`, dan pencarian `query` (sebelum dipotong halaman). |
| `sortedRows` | `T[]` | Baris `filteredRows` setelah diurutkan berdasarkan `sortKey` dan `sortDirection` (termasuk pengurutan rekursif pada `getSubRows`). |
| `visibleIds` | `string[]` | Daftar ID unik (`getRowId`) dari setiap baris yang ada di `visibleRows`. |
| `rowMeta` | `Record<string, TableRowMeta>` | Metadata hierarki per ID baris di `visibleRows`: `{ id: string; depth: number; hasChildren: boolean; isExpanded: boolean; parentId?: string }`. `depth` dimulai dari `0` untuk baris akar, `1` untuk anak tingkat pertama, dst. |
| `rowSpans` | `Record<string, number[]>` | Matriks hasil `computeTableRowSpans(visibleRows, rowSpanKeys)` untuk setiap key di `rowSpanKeys` (`>= 1` untuk sel induk/anchor, `0` untuk sel yang di-merge ke atas). |
| `virtualWindow` | `VirtualWindowResult` | Geometri virtual scroll: `{ startIndex: number; endIndex: number; virtualItems: Array<{ index, start, size, end }>; paddingTop: number; paddingBottom: number; totalHeight: number; clampedScrollTop: number }`. |
| `scrollTop` | `number` | Posisi scroll vertikal saat ini yang sudah di-clamp ke rentang `[0, maxScroll]`. |
| `containerHeight` | `number` | Tinggi viewport kontainer virtual scroll dalam piksel (default `400`). |
| `hasMore` | `boolean` | Menandakan apakah masih tersedia batch data berikutnya pada infinite scroll. |
| `isLoadingMore` | `boolean` | Bernilai `true` selama `triggerLoadMore()` sedang memproses pemuatan batch baru. |
| `query` | `string` | Kata kunci pencarian aktif saat ini. |
| `filters` | `Record<string, string>` | Salinan objek filter kriteria kolom yang sedang aktif. |
| `sortKey` | `string` | Key kolom yang sedang diurutkan (`''` ketika `sortDirection === 'none'`). |
| `sortDirection` | `'asc' \| 'desc' \| 'none'` | Arah pengurutan aktif saat ini. |
| `currentPage` (`page`) | `number` | Nomor halaman aktif saat ini (`1..totalPages`). |
| `pageSize` | `number` | Jumlah baris maksimal per halaman. |
| `totalPages` | `number` | Total halaman hasil paginasi (minimal `1`; selalu `1` saat `virtual.enabled` atau `infinite.enabled` aktif). |
| `totalItems` | `number` | Jumlah total baris di `sortedRows` sebelum dipotong paginasi. |
| `hasNext` / `hasPrev` | `boolean` | Menandakan ketersediaan halaman berikutnya (`currentPage < totalPages`) atau sebelumnya (`currentPage > 1`). |
| `selectedIds` | `string[]` | Daftar seluruh ID baris yang sedang terpilih **lintas halaman**. |
| `expandedIds` | `string[]` | Daftar seluruh ID baris yang sedang terbuka (*expanded*). |
| `selectionState` | `SelectionState` | Status seleksi untuk baris di halaman aktif (`visibleIds`): `{ checked: boolean; indeterminate: boolean; count: number }`. |
| `isEmpty` | `boolean` | Bernilai `true` jika `visibleRows.length === 0`. |

### 3. *Plug-and-Play Binders* (`table.bind*()`)

Setiap metode `bind*()` mengembalikan objek props yang siap di-spread (`{...table.bind*()}` di React/Svelte, `v-bind="table.bind*()"` di Vue 3/Vue 2):

| Binder & Signature | Props yang Dikembalikan | Target Komponen | Perilaku |
| :--- | :--- | :--- | :--- |
| `bindSearch()` | `{ value: string, onValueChange: (q: string) => void }` | `<InputText>` | Menghubungkan input pencarian ke `query` dan memanggil `setQuery(q)` saat pengguna mengetik. |
| `bindHeaderSort(key)` | `{ sortable: true, sortDirection: 'asc' \| 'desc' \| 'none', onSort: () => void }` | `<TableHeaderCell>` | Mengaktifkan tombol sort pada header kolom `key`, menampilkan panah ketika `sortKey === key`, dan memutar siklus `'asc' → 'desc' → 'none'` saat diklik. |
| `bindHeaderCheckbox()` | `{ checked: boolean, indeterminate: boolean, onCheckedChange: (checked: boolean) => void }` | `<TableCheckboxHeaderCell>` | Menampilkan status centang/`indeterminate` untuk baris pada halaman aktif (`visibleIds`) dan memanggil `toggleAllVisible(checked)`. |
| `bindRow(id)` | `{ selected: boolean, expanded: boolean }` | `<TableBodyRow>` | Menandai baris dengan `aria-selected`, warna latar terpilih, dan atribut `data-expanded` (`O(1)` Set lookup). |
| `bindRowCheckbox(id)` | `{ checked: boolean, onCheckedChange: (checked: boolean) => void }` | `<TableCheckboxBodyCell>` | Menghubungkan checkbox baris ke `selectedIds` dan memanggil `toggleRow(id, checked)`. |
| `bindExpandTrigger(id)` | `{ expanded: boolean, expandable: boolean, depth: number, onToggle: () => void }` | `<TableExpandCell>` | Mengatur rotasi chevron, `aria-expanded`, indentasi pohon `depth * 20px`, visibilitas tombol (`expandable: meta.hasChildren` pada mode `getSubRows`), dan `toggleExpand(id)`. |
| `bindExpandableRow(id, colSpan = 5)` | `{ expanded: boolean, colSpan: number }` | `<TableExpandableRow>` | Menampilkan/menyembunyikan baris panel detail di bawah baris induk dengan `colSpan` sesuai jumlah kolom tabel. |
| `bindPagination()` | `{ currentPage: number, totalPages: number, onPageChange: (nextPage: number) => void }` | `<Pagination>` | Menghubungkan komponen paginasi ke halaman aktif dan memanggil `setPage(nextPage)`. |
| `bindVirtualScroll()` | `{ stickyHeader: true, maxHeight: string, onScroll: (event) => void }` | `<Table>` | Mengunci header `<thead>` tetap sticky, mengatur `maxHeight: "${containerHeight}px"`, memperbarui `scrollTop` virtual window, dan memicu `triggerLoadMore()` bila `infinite.enabled: true`. |
| `bindInfiniteScroll()` | `{ reachEndThreshold: number, onReachEnd: () => void, onScroll: (event) => void }` | `<Table>` | Memicu `triggerLoadMore()` saat kontainer tabel di-scroll mendekati batas bawah (`threshold`, default `64px`). |

### 4. Metode Imperatif Controller (`table.*`)

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `getState` | `() => TableSnapshot<T>` | Mengambil snapshot state terbaru (memoized `O(1)` bila tidak ada mutasi). |
| `subscribe` | `(listener: () => void) => () => void` | Mendaftarkan callback perubahan state; mengembalikan fungsi `unsubscribe`. |
| `setRows` | `(nextRows: T[]) => void` | Mengganti seluruh dataset sumber secara reaktif dan membuang ID di `selectedIds` / `expandedIds` yang sudah tidak ada di dataset baru (`retainValidIds`). |
| `appendRows` | `(nextRows: T[], opts?: { hasMore?: boolean; dedupe?: boolean }) => void` | Menambahkan batch baris baru di akhir `sourceRows` dengan deduplikasi ID `O(1)` (default `dedupe: true`), memperbarui `hasMore`, dan mematikan `isLoadingMore` tanpa mereset posisi scroll atau seleksi. |
| `setQuery` | `(nextQuery: string) => void` | Mengubah kata kunci pencarian dan mereset `currentPage = 1` serta `scrollTop = 0`. |
| `setFilter` | `(key: keyof T \| string, value: string) => void` | Mengatur filter kriteria kolom (nilai `''` atau `'all'` otomatis menghapus filter untuk `key` tersebut) dan mereset `currentPage = 1` & `scrollTop = 0`. |
| `clearFilters` | `() => void` | Menghapus seluruh filter kriteria kolom dan mereset `currentPage = 1` & `scrollTop = 0`. |
| `toggleSort` | `(key: keyof T \| string) => void` | Memutar urutan kolom `key` (`'asc' → 'desc' → 'none'`) dan mereset `currentPage = 1` & `scrollTop = 0`. |
| `setSort` | `(key: keyof T \| string, direction: 'asc' \| 'desc' \| 'none') => void` | Mengatur urutan kolom secara eksplisit dan mereset `currentPage = 1` & `scrollTop = 0`. |
| `setPage` | `(nextPage: number) => void` | Berpindah ke halaman `nextPage` (di-clamp ke `1..totalPages`) dan mereset `scrollTop = 0`. |
| `setPageSize` | `(nextSize: number) => void` | Mengubah jumlah baris per halaman dan mereset `currentPage = 1` & `scrollTop = 0`. |
| `toggleRow` | `(id: string, checked?: boolean) => void` | Memilih atau membatalkan pilihan satu baris berdasarkan `id`. |
| `toggleAllVisible` | `(checked: boolean) => void` | Memilih atau membatalkan pilihan seluruh baris yang sedang tampil pada halaman aktif (`visibleIds`). |
| `clearSelection` | `() => void` | Mengosongkan seluruh `selectedIds` lintas halaman. |
| `isExpanded` | `(id: string) => boolean` | Memeriksa apakah baris `id` sedang terbuka (`expanded`). |
| `toggleExpand` | `(id: string, expanded?: boolean) => void` | Membuka atau menutup detail/sub-rows untuk baris `id`. |
| `expandAll` | `(ids?: string[]) => void` | Membuka seluruh baris yang dapat di-expand (atau daftar `ids` tertentu). |
| `collapseAll` | `() => void` | Menutup seluruh baris yang sedang terbuka. |
| `getCellRowSpan` | `(rowIndex: number, key: keyof T \| string) => number` | Mengembalikan nilai `rowSpan` untuk baris `rowIndex` pada kolom `key` (`>= 1` untuk sel induk/anchor yang harus dirender, `0` untuk sel tertutup yang harus di-skip). |
| `setScrollTop` | `(nextScrollTop: number) => void` | Memperbarui posisi `scrollTop` virtual window secara manual. |
| `setContainerHeight` | `(nextHeight: number) => void` | Memperbarui tinggi viewport `containerHeight` secara manual. |
| `setHasMore` | `(nextHasMore: boolean) => void` | Mengatur flag `hasMore` pada infinite scroll. |
| `setLoadingMore` | `(loading: boolean) => void` | Mengatur flag `isLoadingMore` secara manual. |
| `triggerLoadMore` | `() => void` | Memanggil `infinite.onLoadMore()` bila `hasMore === true` dan `!isLoadingMore` (aman terhadap pemanggilan ganda dan promise rejection). |
| `reset` | `() => void` | Mengembalikan `query`, `filters`, `sortKey`, `sortDirection`, `page`, `pageSize`, `selectedIds`, `expandedIds`, `scrollTop`, `hasMore`, dan `isLoadingMore` ke nilai awal `options`. |
| `dispose` | `() => void` | Khusus return value `useTable` di **Vue 2**: melepas langganan observer saat `beforeDestroy()`. |

### 5. Fungsi Murni (`core-table.ts` & `core-virtual.ts`)

Seluruh fungsi di bawah ini bebas side-effect (100% SSR-safe) dan diekspor langsung dari `@komerce-design/{react,vue3,vue2,svelte,angular}`:

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `getTableCellValue` | `<T>(row: T, keyPath: keyof T \| string) => unknown` | Mengambil nilai sel dari objek baris; mendukung properti langsung maupun *nested dot-path* (mis. `'partner.address.city'`) dengan aman terhadap `null`/`undefined`. |
| `sortTableRows` | `<T>(rows: T[], sortKey: keyof T \| string, direction?: 'asc' \| 'desc', customComparator?: (a: T, b: T) => number) => T[]` | Mengurutkan salinan array menggunakan singleton `Intl.Collator` (`{ numeric: true, sensitivity: 'base' }`), mendukung nested key path, custom comparator, dan penempatan `null`/`undefined` di akhir. |
| `filterTableRows` | `<T>(rows: T[], query: string, searchKeys?: Array<keyof T \| string>, getSubRows?: (row: T) => T[] \| undefined) => T[]` | Memfilter array secara *case-insensitive* terhadap `query` (mendukung nested key path dan pencocokan rekursif pada `getSubRows`). |
| `paginateTableRows` | `<T>(rows: T[], page?: number, pageSize?: number) => { data: T[]; totalPages: number; totalItems: number; currentPage: number; hasNext: boolean; hasPrev: boolean }` | Memotong array sesuai halaman dan menghitung metadata paginasi dengan batas aman (`1..totalPages`). |
| `computeTableRowSpans` | `<T>(rows: ReadonlyArray<T>, keys: ReadonlyArray<keyof T \| string>) => Record<string, number[]>` | Menghitung matriks `rowSpan` hierarkis (`>= 1` untuk baris anchor, `0` untuk sel yang di-merge ke atas). Kolom anak di sebelah kanan tidak pernah melintasi batas grup kolom induk di sebelah kirinya. |
| `getSelectionState` | `(ids: string[], selected: string[] \| ReadonlySet<string>) => { checked: boolean; indeterminate: boolean; count: number }` | Menghitung status checkbox header untuk sekumpulan ID baris yang tampil di layar (`O(1)` Set lookup). |
| `toggleSelection` | `(selected: string[], ids: string[], checked: boolean) => string[]` | Menambahkan atau menghapus satu/banyak ID dari daftar seleksi tanpa duplikasi (`Set`). |
| `handleTableContainerScroll` | `(event: unknown, onScroll?: (event: unknown) => void, onReachEnd?: () => void, reachEndThreshold?: number) => void` | Helper handler event `scroll` kontainer tabel yang meneruskan `onScroll(event)` dan memanggil `onReachEnd()` saat `isNearScrollBottom` terpenuhi. |
| `getVirtualWindow` | `(options: VirtualWindowOptions) => VirtualWindowResult` | Menghitung window baris yang terlihat (`startIndex`, `endIndex`, `virtualItems`, `paddingTop`, `paddingBottom`, `totalHeight`, `clampedScrollTop`) untuk tinggi baris tetap (`O(1)`) maupun tinggi baris dinamis (`itemHeights` array/fungsi dengan binary search `O(log N)`). |
| `isNearScrollBottom` | `(metrics: ScrollBottomMetrics \| null \| undefined, threshold?: number) => boolean` | Mendeteksi apakah `scrollHeight - (scrollTop + clientHeight) <= threshold` (default `64px`). |

```ts
import {
  getTableCellValue,
  sortTableRows,
  getVirtualWindow,
  isNearScrollBottom,
} from '@komerce-design/react';

// 1. Ambil nilai nested keyPath dengan aman
const city = getTableCellValue({ partner: { city: 'Bandung' } }, 'partner.city'); // 'Bandung'

// 2. Urutkan dengan custom comparator (mis. prioritas SLA)
const sorted = sortTableRows(orders, 'priority', 'asc', (a, b) => a.priorityRank - b.priorityRank);

// 3. Hitung virtual window (mendukung itemHeight tetap O(1) atau itemHeights dinamis O(log N))
const win = getVirtualWindow({
  totalItems: 10000,
  itemHeight: 33,
  containerHeight: 220,
  scrollTop: 660,
  overscan: 2,
});
// win.startIndex -> 18, win.endIndex -> 29, win.paddingTop -> 594, win.paddingBottom -> 329043

// 4. Cek apakah scroll sudah<= 64px dari batas bawah
const shouldLoadNext = isNearScrollBottom({ scrollTop: 1700, clientHeight: 220, scrollHeight: 1980 }, 64); // true
```

---

## Perilaku Mendalam Controller & Pola Arsitektur

### 1. Seleksi Baris: *Page-Scoped* Header Checkbox vs *Persistent* Selection Lintas Halaman

- **Header Checkbox (`bindHeaderCheckbox` / `toggleAllVisible`)**: Hanya menghitung dan mengubah status centang untuk baris yang **sedang tampil di halaman aktif (`visibleIds`)**. Jika halaman 1 memiliki 3 baris terpilih lalu Anda pindah ke halaman 2 yang belum ada baris terpilih, checkbox header di halaman 2 akan berstatus `checked: false` (bukan `indeterminate`), sehingga mencentang header di halaman 2 hanya menambahkan baris halaman 2 tanpa menghapus seleksi halaman 1.
- **Persistensi Saat Pindah Halaman & Pencarian**: `selectedIds` disimpan di dalam `Set<string>` internal yang **tetap bertahan** ketika pengguna berpindah halaman (`setPage`), mengubah urutan (`toggleSort`), maupun mengetik kata kunci pencarian (`setQuery`). Ketika `setRows(nextRows)` dipanggil dengan dataset baru, controller otomatis memanggil `retainValidIds` untuk membersihkan ID yang sudah tidak ada di dataset sumber.
- **Memilih Seluruh Data Hasil Filter Lintas Halaman**: Untuk membuat tombol *"Pilih semua N data hasil pencarian"* (seperti di Gmail/Shopify), iterasi `table.filteredRows`:

```ts
// Pilih seluruh baris hasil filter lintas halaman (bukan hanya halaman aktif):
const selectAllFiltered = () => {
  for (const row of table.filteredRows) {
    table.toggleRow(row.id, true);
  }
};
```

### 2. Pencarian (`setQuery` & `filterTableRows`): Case-Insensitive, Sinkron & Auto-Reset

- **Case-Insensitive & Trimmed**: Query otomatis di-normalisasi dengan `query.toLowerCase().trim()` dan dicocokkan sebagai substring terhadap setiap key di `searchKeys` (mendukung *nested dot-path* seperti `'customer.email'`). Pada tabel pohon (`getSubRows`), jika sub-baris anak cocok dengan query, baris induknya otomatis dipertahankan.
- **Eksekusi Sinkron (Tanpa Debounce Internal)**: `setQuery` memperbarui state secara sinkron (`0ms`) agar komponen *controlled input* `<InputText {...table.bindSearch()} />` tidak pernah mengalami *cursor jumping* atau keterlambatan karakter saat diketik cepat. Jika Anda menyinkronkan pencarian ke endpoint API (*server-side*), pasang debounce (`250–300ms`) pada efek pemanggil API, bukan pada state nilai input.
- **Auto-Reset Halaman & Scroll**: Setiap pemanggilan `setQuery`, `setFilter`, `clearFilters`, `toggleSort`, `setSort`, atau `setPageSize` secara otomatis mengembalikan `currentPage` ke `1` dan `scrollTop` ke `0` agar pengguna tidak terjebak di nomor halaman kosong.

### 3. Pengurutan (`bindHeaderSort` vs `sortTableRows`, Custom Comparator & Format Angka)

- **Natural Sort (`Intl.Collator`)**: Secara default, string diurutkan dengan singleton `Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })` sehingga `"AWB-2"` berada sebelum `"AWB-10"`, angka diurutkan secara numerik `(a - b)`, dan nilai `null`/`undefined` selalu ditempatkan di urutan paling akhir.
- **Pola `amount` (Number) vs `amountText` (Formatted String)**: Jangan mengirim string terformat (`"Rp 1.250.000"`) sebagai `sortKey` karena titik ribuan akan dibaca sebagai teks. Simpan nilai numerik `amount: 1250000` untuk `bindHeaderSort('amount')`, dan tampilkan string terformat `amountText` di dalam sel.
- **Custom Comparator (`comparators`)**: Untuk urutan khusus (misalnya locale tertentu, urutan status `'Pending' < 'Diproses' < 'Selesai'`, atau objek Date), daftarkan fungsi pembanding pada opsi `comparators`:

```tsx
// A. Menggunakan bindHeaderSort + custom comparator di useTable:
const STATUS_RANK: Record<string, number> = { Diproses: 1, Dikirim: 2, Selesai: 3 };
const table = useTable({
  rows: ORDERS,
  comparators: {
    status: (a, b) => (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99),
  },
});
// Di JSX: <TableHeaderCell {...table.bindHeaderSort('status')}>Status</TableHeaderCell>

// B. Menggunakan sortTableRows langsung tanpa controller (Level 1 / External Store):
const sortedRows = sortTableRows(
  ORDERS,
  sortKey,
  sortDir === 'desc' ? 'desc' : 'asc',
  sortKey === 'status' ? (a, b) => (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99) : undefined
);
```

### 4. Mode Server-Side (Search, Sort & Paginasi lewat API Backend)

Pada dashboard produksi yang datanya mencapai ratusan ribu baris di database, filter, sorting, dan pemotongan halaman dilakukan oleh backend API (yang mengembalikan `{ items: Order[], totalPages: number, totalItems: number }`). Dalam mode **Server-Side**, jangan gunakan `paginateTableRows` lokal; ikat `<InputText>`, `<TableHeaderCell>`, dan `<Pagination>` ke state parameter query API Anda, atau gunakan `useTable` hanya untuk mengelola seleksi/ekspansi pada halaman yang sedang aktif:

```tsx
import React, { useEffect, useState } from 'react';
import {
  InputText, Pagination, Table, TableHeader, TableBody, TableHeaderRow,
  TableHeaderCell, TableBodyRow, TableBodyCell, TableLoading, TableEmpty,
} from '@komerce-design/react';

export function ServerSideOrdersTable() {
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<'customer' | 'amount'>('customer');
  const [sortDir, setSortDir] = useState<'asc' | 'desc' | 'none'>('asc');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: any[]; totalPages: number; totalItems: number }>({
    items: [], totalPages: 1, totalItems: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let aborted = false;
    setLoading(true);
    // Panggil endpoint backend dengan query, sortKey, sortDir, dan page
    fetch(`/api/orders?q=${encodeURIComponent(query)}&sort=${sortKey}&dir=${sortDir}&page=${page}`)
      .then((r) => r.json())
      .then((res) => { if (!aborted) setData(res); })
      .finally(() => { if (!aborted) setLoading(false); });
    return () => { aborted = true; };
  }, [query, sortKey, sortDir, page]);

  const handleSort = (key: 'customer' | 'amount') => {
    setPage(1);
    if (sortKey !== key) { setSortKey(key); setSortDir('asc'); }
    else setSortDir((d) => (d === 'asc' ? 'desc' : d === 'desc' ? 'none' : 'asc'));
  };

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <InputText
        label="Cari di Server"
        value={query}
        onValueChange={(q) => { setQuery(q); setPage(1); }}
      />
      <Table caption="Daftar pesanan server-side" className={loading && data.items.length > 0 ? 'kd:opacity-60' : ''}>
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell sortable sortDirection={sortKey === 'customer' ? sortDir : 'none'} onSort={() => handleSort('customer')}>
              Pelanggan
            </TableHeaderCell>
            <TableHeaderCell align="right" sortable sortDirection={sortKey === 'amount' ? sortDir : 'none'} onSort={() => handleSort('amount')}>
              Total
            </TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {loading && data.items.length === 0 ? (
            <TableLoading colSpan={2} label="Memuat halaman dari server..." />
          ) : data.items.length > 0 ? (
            data.items.map((row) => (
              <TableBodyRow key={row.id}>
                <TableBodyCell>{row.customer}</TableBodyCell>
                <TableBodyCell align="right">{row.amountText}</TableBodyCell>
              </TableBodyRow>
            ))
          ) : (
            <TableEmpty colSpan={2} title="Data tidak ditemukan" showCTA ctaLabel="Reset" onCtaClick={() => { setQuery(''); setPage(1); }} />
          )}
        </TableBody>
      </Table>
      <Pagination currentPage={page} totalPages={data.totalPages} onPageChange={setPage} />
    </div>
  );
}
```

---

## Panduan Penggunaan & Konvensi Komponen

### 1. Kapan Memakai `useTable` vs `createTableController` di React, Vue 3, dan Vue 2?

- **`useTable(options)` (Direkomendasikan di dalam komponen React, Vue 3, dan Vue 2)**: Mengelola siklus hidup controller dan berlangganan perubahan state secara otomatis (`useSyncExternalStore` di React, `shallowRef` + `onScopeDispose` di Vue 3, `Vue.observable` di Vue 2).
- **`createTableController(options)` + `useTable(ctrl)`**: Gunakan pola dua langkah ini ketika konfigurasi `options` membutuhkan referensi ke instance controller itu sendiri (seperti di skenario 6 `table/virtual`, di mana callback `infinite.onLoadMore` memanggil `ctrl.appendRows(...)` dan `ctrl.setHasMore(false)`), atau ketika instance controller dibuat di luar komponen (misalnya di dalam store Pinia/Zustand) lalu diikat ke komponen UI dengan `useTable(ctrl)`.
- **Svelte 5 & Angular 14**: Selalu menggunakan `createTableController(options)` secara langsung karena reaktivitas Svelte (`$state` + `onDestroy`) dan Angular (`OnDestroy`) bekerja langsung di atas `table.subscribe(...)`.

### 2. `<TableHeader>` / `<TableBody>` / `<TableFooter>` vs `<thead>` / `<tbody>` / `<tfoot>` Mentah

Keduanya **100% kompatibel dan menghasilkan struktur tabel HTML standar**:
- `<TableHeader>` merender `<thead data-kd class="kd:bg-background-muted">`, `<TableBody>` merender `<tbody data-kd class="kd:divide-y kd:divide-border-default">`, dan `<TableFooter>` merender `<tfoot data-kd class="kd:border-t-2 kd:border-border-default kd:bg-background-muted kd:font-medium">`.
- Gunakan komponen `<TableHeader>`, `<TableBody>`, dan `<TableFooter>` agar token latar header/footer dan garis pemisah antar baris selalu konsisten di 5 framework.

### 3. `stickyHeader` pada `<Table>` vs `sticky` pada `<TableHeader>`

- **`stickyHeader` pada `<Table>` (Direkomendasikan)**: Mengaktifkan `kd:overflow-y-auto` pada kontainer scroll `<Table>` (bersama `maxHeight`) **sekaligus** menempelkan `<thead>` di bagian atas (`kd:[&_thead]:sticky kd:[&_thead]:top-0 kd:[&_thead]:z-10`). `table.bindVirtualScroll()` sudah mengembalikan `stickyHeader: true` secara otomatis, sehingga Anda cukup merender `<TableHeader>` biasa tanpa prop tambahan.
- **`sticky` pada `<TableHeader>`**: Hanya menambahkan `kd:sticky kd:top-0 kd:z-10` pada elemen `<thead>`. Gunakan prop ini hanya jika kontainer scroll vertikal dikelola oleh elemen pembungkus eksternal di luar `<Table>`.

### 4. Loading saat Refetch vs Initial Load & Penanganan Error State

- **Initial Load vs Refetch**: Saat tabel pertama kali dimuat dan belum ada baris, render `<TableLoading colSpan={jumlahKolom} />` di dalam `<TableBody>`. Namun saat pengguna sedang berpindah halaman atau melakukan *background refetch*, **pertahankan baris lama tetap tampil** dan tambahkan kelas `className={isRefetching ? 'kd:opacity-60 kd:pointer-events-none kd:transition-opacity' : ''}` pada `<Table>` agar tinggi tabel tidak melompat (*layout shift*).
- **Error State (Pengganti `TableError`)**: Gunakan `<TableEmpty>` dengan pesan kesalahan dan tombol *Retry* (`showCTA={true}`, `ctaLabel="Coba Lagi"`, `onCtaClick={() => refetch()}`), serta prop `icon` kustom bila ingin mengganti ikon pencarian default dengan ikon peringatan.

### 5. Lebar Kolom, Truncation, & Responsivitas Mobile

- **Scroll Horizontal Otomatis di Mobile**: `<Table>` membungkus `<table>` dengan `<div class="kd:w-full kd:overflow-x-auto">`. Pada layar sempit (mobile), tabel otomatis dapat digeser horizontal tanpa merusak lebar halaman.
- **Mengunci Lebar & Memotong Teks Panjang (*Truncation*)**: Berikan kelas lebar dan `kd:truncate` pada `<TableHeaderCell>` / `<TableBodyCell>` (mis. `className="kd:max-w-48 kd:truncate"` atau `className="kd:w-36 kd:whitespace-nowrap"`), serta kunci kolom identitas pertama dengan `sticky="left" bordered` dan kolom aksi terakhir dengan `sticky="right"`.

### 6. Pola Aksi per Baris (Row Action) & Aksi Massal (Bulk Actions)

- **Aksi per Baris & Isolasi Klik (`stopPropagation`)**: Jika `<TableBodyRow onClick={...}>` digunakan untuk membuka detail baris saat diklik, pastikan elemen interaktif di dalam sel (seperti tombol aksi/kebab menu atau wrapper checkbox) memanggil `e.stopPropagation()` agar klik tombol aksi tidak ikut memicu `onClick` baris. Untuk menonaktifkan baris tertentu, gunakan prop `disabled` pada `<TableBodyRow disabled>` dan `<TableCheckboxBodyCell disabled>`.
- **Aksi Massal Selain Reset Pilihan**: Gunakan `table.selectedIds` untuk mengeksekusi aksi bisnis (seperti ekspor CSV, cetak resi massal, atau hapus batch):

```tsx
const selectedOrders = table.allRows.filter((row) => table.selectedIds.includes(row.id));
// Contoh Bulk Action: Ekspor baris terpilih lalu bersihkan seleksi
const handleBulkExport = () => {
  exportToCsv(selectedOrders);
  table.clearSelection();
};
```

### 7. Batasan & Kombinasi Fitur Virtual Scroll

- **Tinggi Baris Seragam vs Dinamis**: Gunakan `virtual.itemHeight` (mis. `33` untuk `<Table compact>` atau `48` untuk tabel standar) untuk perhitungan `O(1)`. Jika tinggi baris bervariasi, berikan `virtual.itemHeights: (index) => number` (dihitung dengan *prefix-sum binary search* `O(log N)`). Hindari menggabungkan `<TableExpandableRow>` dengan `itemHeight` statis karena baris detail menambah elemen `<tr>` ekstra di DOM; untuk struktur bertingkat di dalam virtual scroll, gunakan **`getSubRows`** karena sub-baris yang terbuka diratakan langsung ke dalam `visibleRows` sebelum dipotong oleh `virtualWindow`!
- **Kombinasi dengan Search, Sort, Seleksi & Tree**: Virtual scroll kompatibel penuh dengan `bindSearch()`, `bindHeaderSort()`, `setFilter()`, `bindHeaderCheckbox()`, `bindRowCheckbox()`, `getSubRows`, dan `infinite` (`appendRows`). Saat `virtual.enabled: true`, paginasi halaman dilewati sehingga seluruh hasil filter/sort ditampilkan dalam satu aliran virtual.
- **Hubungan `virtual.containerHeight` dan `Table.maxHeight`**: `virtual.containerHeight` (angka piksel, mis. `220`) menentukan jumlah baris di dalam viewport sekaligus menghasilkan prop `maxHeight: "220px"` dan `overflowAnchor: "none"` pada `<Table>` melalui `bindVirtualScroll()`.

### 8. Typing TypeScript (`useTable<Row>` & `keyof Row`)

`useTable<T>` dan `createTableController<T>` mendukung inferensi tipe generic penuh dari `rows` maupun deklarasi tipe eksplisit:

```ts
import { useTable } from '@komerce-design/react';

interface OrderRow {
  id: string;
  customer: string;
  amount: number;
  partner: { city: string };
}

const table = useTable<OrderRow>({
  rows: orders,
  getRowId: (row) => row.id,               // row otomatis bertipe OrderRow
  searchKeys: ['id', 'customer'],          // autocomplete keyof OrderRow
  comparators: {
    amount: (a, b) => a.amount - b.amount, // a & b otomatis bertipe OrderRow
  },
});

// bindHeaderSort menerima keyof OrderRow ('id' | 'customer' | 'amount' | 'partner') maupun dot-path string ('partner.city')
const sortProps = table.bindHeaderSort('amount');
```

---

## Referensi API Komponen Visual (`Table*`)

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

## Interaksi Keyboard & Aksesibilitas (WAI-ARIA Table Pattern)

Komponen `Table` mengimplementasikan spesifikasi [WAI-ARIA Table Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/) (tabel data semantik, bukan * ARIA Grid / Spreadsheet*):
- **Urutan Fokus `Tab` & Kolom Sticky**: Fokus keyboard (`Tab` / `Shift + Tab`) bergerak mengikuti urutan elemen interaktif di dalam DOM (`<TableCheckboxHeaderCell>`, `<TableHeaderCell sortable>`, `<TableExpandCell>`, `<TableCheckboxBodyCell>`, dan tombol aksi di dalam sel). Pengaturan `sticky="left"` atau `sticky="right"` hanya mengubah posisi visual CSS (`position: sticky`) tanpa mengubah urutan fokus tabulasi. Tombol panah (`ArrowUp` / `ArrowDown` / `PageUp` / `PageDown`) sengaja tidak dibajak untuk navigasi antar sel agar tetap berfungsi alami menggulir halaman maupun viewport virtual scroll.
- **Pengumuman Screen Reader (ARIA)**:
  - `caption` pada `<Table caption="...">` dirender sebagai `<caption class="kd:sr-only">` — tersembunyi secara visual agar tampilan tabel tetap bersih, namun selalu diumumkan sebagai nama aksesibel tabel saat pembaca layar memasuki `<table>`.
  - `<TableHeaderCell sortable>` menyetel `aria-sort="ascending"`, `"descending"`, atau `"none"` pada elemen `<th>` (serta otomatis mengatur `scope="colgroup"` saat `colSpan > 1` dan `scope="col"` untuk kolom tunggal).
  - `<TableBodyRow>` menyetel `aria-selected="true" | "false"`, `aria-disabled="true"` (ketika `disabled={true}`), `data-expanded="true" | "false"`, serta `aria-rowindex` (1-based) yang berpasangan dengan `aria-rowcount` pada `<Table>` saat virtual scroll aktif (`ariaRowCount={-1}` ketika `hasMore === true`).
  - `<TableCheckboxHeaderCell>` menggunakan `<button role="checkbox" aria-checked="true" | "false" | "mixed">` sehingga status *indeterminate* selalu diumumkan sebagai `"mixed"` sesuai aturan WAI-ARIA.
  - `<TableLoading>` merender kontainer `role="status" aria-live="polite"` dengan teks `label` untuk pembaca layar.

::keyboard{component="table"}

## Status Verifikasi E2E

::status{component="table"}

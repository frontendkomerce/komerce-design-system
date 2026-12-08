---
title: Table
family: Tampilan Data
apg: https://www.w3.org/WAI/ARIA/apg/patterns/table/
order: 8
---

# Table

`Table` menyajikan kumpulan data terstruktur dalam baris dan kolom untuk kebutuhan dashboard seperti daftar pesanan, inventaris, laporan keuangan, hingga hierarki pengiriman. Seluruh komponen visualnya dirancang *composition-first* dan terintegrasi langsung dengan **Headless Table Controller** (`useTable` & `createTableController`) untuk menangani pencarian, pengurutan, seleksi, ekspansi baris, paginasi, hingga virtual scroll.

## Pilih Pendekatan

| Level | Pendekatan | Simbol Utama | Kapan Digunakan |
| :--- | :--- | :--- | :--- |
| **Level 1 — Presentational** | Komponen `<Table*>` + state eksternal / `sortTableRows` | `<Table>`, `<TableHeaderCell>`, `<TableBodyRow>`, `sortTableRows` | Tabel statis, tabel sederhana tanpa paginasi, atau tabel **Server-Side** yang state query/sort/page-nya dikendalikan penuh oleh URL router & API backend. |
| **Level 2 — Headless Controller + Binders** | `useTable` (React, Vue 3, Vue 2) / `createTableController` (Svelte, Angular) + `bind*()` | `bindSearch`, `bindHeaderSort`, `bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`, `bindExpandTrigger`, `bindExpandableRow`, `bindPagination`, `bindVirtualScroll`, `bindInfiniteScroll` | Tabel interaktif kaya fitur: pencarian *case-insensitive*, filter multi-kriteria, tri-state sorting, seleksi lintas halaman + bulk action, baris detail (*collapsible*), tree `getSubRows`, merge `rowSpanKeys`, serta virtual & infinite scroll. |
| **Level 3 — Pure Functional Helpers** | Fungsi murni `core-table` & `core-virtual` | `getTableCellValue`, `sortTableRows`, `filterTableRows`, `paginateTableRows`, `computeTableRowSpans`, `getSelectionState`, `toggleSelection`, `getVirtualWindow`, `isNearScrollBottom` | Mengintegrasikan perhitungan matriks `rowSpan`, window virtualisasi, atau seleksi ke global store eksternal (Redux, Pinia, NgRx) maupun tampilan non-tabel (*card grid* / *custom list*). |

- **`useTable(options)` vs `createTableController(options)`**:
  - Gunakan **`useTable(options)`** langsung di dalam komponen **React**, **Vue 3**, dan **Vue 2** agar siklus hidup dan pembaruan state tabel dikelola otomatis.
  - Gunakan pola dua langkah **`const ctrl = createTableController(options)` lalu `useTable(ctrl)`** apabila callback di dalam `options` perlu memanggil metode controller itu sendiri (misalnya `infinite.onLoadMore` yang memanggil `ctrl.appendRows(...)`), atau bila instance controller dibuat di luar komponen (seperti di dalam store).
  - Di **Svelte 5** dan **Angular 14**, selalu gunakan **`createTableController(options)`** secara langsung bersama `table.subscribe(...)`.
- **`<TableHeader>` / `<TableBody>` / `<TableFooter>` vs `<thead>` / `<tbody>` / `<tfoot>` mentah**: Keduanya menghasilkan elemen HTML tabel semantik yang setara dan dapat dipertukarkan. Gunakan `<TableHeader>`, `<TableBody>`, dan `<TableFooter>` agar warna latar header/footer serta garis pemisah baris otomatis mengikuti token design system.
- **`stickyHeader` di `<Table>` vs `sticky` di `<TableHeader>`**: Gunakan **`stickyHeader` pada `<Table>`** (direkomendasikan) karena mengaktifkan scroll vertikal pada kontainer `<Table>` (bersama `maxHeight`) sekaligus mengunci `<thead>` di bagian atas (`table.bindVirtualScroll()` sudah menyertakannya otomatis). Gunakan `sticky` pada `<TableHeader>` hanya bila kontainer scroll vertikal dikelola oleh elemen pembungkus di luar `<Table>`.

## Mulai Cepat

Salin pola Level 2 berikut untuk membuat tabel dengan fitur pencarian, pengurutan kolom, seleksi checkbox, dan paginasi:

```tsx
import { useTable, InputText, Pagination, Table, TableHeader, TableBody, TableHeaderRow, TableHeaderCell, TableBodyRow, TableBodyCell, TableCheckboxHeaderCell, TableCheckboxBodyCell } from '@km-design-system/react';

export function QuickOrderTable({ orders }: { orders: Array<{ id: string; customer: string; amount: number; amountText: string }> }) {
  const table = useTable({ rows: orders, searchKeys: ['id', 'customer'], initialPageSize: 10 });

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <InputText placeholder="Cari pesanan..." {...table.bindSearch()} />
      <Table caption="Daftar pesanan">
        <TableHeader>
          <TableHeaderRow>
            <TableCheckboxHeaderCell {...table.bindHeaderCheckbox()} />
            <TableHeaderCell {...table.bindHeaderSort('customer')}>Pelanggan</TableHeaderCell>
            <TableHeaderCell align="right" {...table.bindHeaderSort('amount')}>Total</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {table.visibleRows.map((row) => (
            <TableBodyRow key={row.id} {...table.bindRow(row.id)}>
              <TableCheckboxBodyCell {...table.bindRowCheckbox(row.id)} />
              <TableBodyCell>{row.customer}</TableBodyCell>
              <TableBodyCell align="right">{row.amountText}</TableBodyCell>
            </TableBodyRow>
          ))}
        </TableBody>
      </Table>
      <Pagination {...table.bindPagination()} />
    </div>
  );
}
```

## Contoh

:::scenario{id="table/basic" title="Seleksi & Sort Dasar"}
Contoh Level 1 tanpa controller: klik checkbox baris atau header untuk menyeleksi data (termasuk status *indeterminate*), dan klik header kolom *Pelanggan* untuk memutar arah pengurutan (`asc` → `desc` → `none`). Saat `sortDirection === 'none'`, header tampil bersih tanpa ikon panah.
:::

:::scenario{id="table/headless" title="Headless Controller"}
Menggunakan `useTable` / `createTableController` untuk pencarian (`bindSearch`), pengurutan tri-state (`bindHeaderSort`), seleksi halaman aktif (`bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`), aksi massal (`clearSelection`), state skeleton (`TableLoading`), tampilan kosong (`TableEmpty` + `reset()`), dan paginasi (`bindPagination`). Kolom **Total** diurutkan berdasarkan angka `amount`, namun menampilkan teks `amountText`.
:::

:::scenario{id="table/collapsible" title="Baris Detail (Collapsible)"}
Gunakan `TableExpandCell` (`bindExpandTrigger(id)`) dan `TableExpandableRow` (`bindExpandableRow(id, colSpan)`) untuk membuka atau menutup panel rincian di bawah baris induk, seperti rincian paket bundling atau histori resi. Argumen kedua `bindExpandableRow(id, 5)` menyesuaikan `colSpan` dengan jumlah kolom tabel.
:::

:::scenario{id="table/tree" title="Tree & Kolom Sticky"}
Berikan `getSubRows: (row) => row.children` untuk meratakan struktur pohon bertingkat secara otomatis lengkap dengan indentasi per level di dalam `<TableExpandCell>`, pengurutan rekursif, serta tombol `expandAll()` dan `collapseAll()`. Prop `sticky="left" bordered` dipasang pada kolom pertama (*Wilayah / Hub*) untuk mengunci kolom identitas di kiri, sedangkan `sticky="right"` mengunci kolom terakhir (*Volume Harian*).
:::

:::scenario{id="table/span" title="Merge Cell"}
Seluruh komponen sel mendukung `colSpan`, `rowSpan`, `bordered`, dan `sticky`. Untuk menggabungkan baris berurutan yang bernilai sama secara otomatis sesuai hierarki kolom kiri-ke-kanan, gunakan `computeTableRowSpans(rows, ['partner'])` atau opsi `rowSpanKeys` + `table.getCellRowSpan(rowIndex, key)`.
:::

:::scenario{id="table/virtual" title="Virtual & Infinite Scroll"}
Untuk dataset ribuan baris, aktifkan `virtual: { enabled: true, itemHeight: 33, containerHeight: 220 }` dan `infinite: { enabled: true, hasMore: true, onLoadMore }`. Contoh ini memakai pola `const ctrl = createTableController(...)` lalu `useTable(ctrl)` karena `onLoadMore` memanggil `ctrl.appendRows(...)`. Saat `hasMore` masih `true`, `ariaRowCount` diisi `-1` karena total akhir baris belum diketahui.
:::

## Pola Umum

### Seleksi & Bulk Action

- **Checkbox Header Berlaku pada Halaman Aktif**: `bindHeaderCheckbox()` dan `toggleAllVisible(checked)` hanya menghitung serta mengubah status centang untuk baris yang sedang tampil di halaman aktif (`visibleIds`). Mencetang header di halaman 2 hanya memilih baris halaman 2 tanpa menghapus pilihan di halaman 1.
- **Pilihan Bertahan Lintas Halaman & Pencarian**: `selectedIds` tetap tersimpan saat pengguna berpindah halaman (`setPage`), mengubah urutan (`toggleSort`), maupun mengetik kata kunci pencarian (`setQuery`). Saat dataset sumber diganti lewat `setRows(nextRows)`, ID yang sudah tidak ada pada data baru otomatis dibersihkan.
- **Memilih Seluruh Data Hasil Filter & Menjalankan Bulk Action**: Untuk memilih seluruh baris hasil pencarian lintas halaman atau menjalankan aksi massal (seperti ekspor CSV) selain mereset pilihan:

```ts
// 1. Pilih seluruh baris hasil filter lintas halaman (bukan hanya halaman aktif)
const selectAllFiltered = () => {
  for (const row of table.filteredRows) {
    table.toggleRow(row.id, true);
  }
};

// 2. Jalankan bulk action (mis. ekspor CSV) lalu bersihkan seleksi
const handleBulkExport = () => {
  const selectedOrders = table.allRows.filter((row) => table.selectedIds.includes(row.id));
  exportToCsv(selectedOrders);
  table.clearSelection();
};
```

### Pencarian & Filter

- **Case-Insensitive & Nested Key**: Query otomatis dinormalisasi (huruf kecil dan tanpa spasi tepi) lalu dicocokkan sebagai substring terhadap setiap kolom di `searchKeys`, termasuk *nested dot-path* seperti `'partner.warehouse.city'`. Pada tabel pohon (`getSubRows`), baris induk otomatis dipertahankan apabila ada sub-baris anak yang cocok.
- **Eksekusi Sinkron (Tanpa Debounce Internal)**: `setQuery` memperbarui state seketika agar `<InputText {...table.bindSearch()} />` tidak mengalami *cursor jumping* saat diketik cepat. Jika pencarian memicu request ke API server, pasang debounce (`250–300ms`) pada fungsi pemanggil API, bukan pada nilai input.
- **Otomatis Kembali ke Halaman 1**: Pemanggilan `setQuery`, `setFilter`, `clearFilters`, `toggleSort`, `setSort`, atau `setPageSize` otomatis mengembalikan `currentPage` ke `1` dan `scrollTop` ke `0`.

### Pengurutan (Sort)

- **Natural Sort (`Intl.Collator`)**: String diurutkan dengan `Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })` sehingga `"AWB-2"` berada sebelum `"AWB-10"`, angka diurutkan secara numerik, dan nilai `null`/`undefined` selalu diletakkan di akhir.
- **Pola `amount` (Number) vs `amountText` (Formatted String)**: Jangan mengirim teks berformat mata uang (`"Rp 1.250.000"`) sebagai `sortKey` karena titik ribuan akan dibaca sebagai string. Gunakan field angka `amount: 1250000` pada `bindHeaderSort('amount')`, dan render `amountText` di dalam sel.
- **Custom Comparator (`comparators`) & `bindHeaderSort` vs `sortTableRows`**: Untuk urutan bisnis khusus (seperti urutan status `'Diproses' < 'Dikirim' < 'Selesai'`), daftarkan comparator per kolom di `useTable`, atau panggil fungsi murni `sortTableRows` bila tidak memakai controller:

```tsx
const STATUS_RANK: Record<string, number> = { Diproses: 1, Dikirim: 2, Selesai: 3 };

// A. Level 2 — Menggunakan bindHeaderSort + opsi comparators di useTable:
const table = useTable({
  rows: ORDERS,
  comparators: {
    status: (a, b) => (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99),
  },
});
// Di JSX: <TableHeaderCell {...table.bindHeaderSort('status')}>Status</TableHeaderCell>

// B. Level 1 / 3 — Memanggil fungsi murni sortTableRows langsung:
const sortedRows = sortTableRows(
  ORDERS,
  sortKey,
  sortDir === 'desc' ? 'desc' : 'asc',
  sortKey === 'status' ? (a, b) => (STATUS_RANK[a.status] ?? 99) - (STATUS_RANK[b.status] ?? 99) : undefined
);
```

### Mode Server-Side

Ketika pencarian, pengurutan, dan paginasi dihitung oleh backend API (yang mengembalikan `{ items, totalPages, totalItems }`), ikat `<InputText>`, `<TableHeaderCell>`, dan `<Pagination>` langsung ke state parameter query API tanpa memotong halaman ulang di sisi klien:

```tsx
import React, { useEffect, useState } from 'react';
import {
  InputText, Pagination, Table, TableHeader, TableBody, TableHeaderRow,
  TableHeaderCell, TableBodyRow, TableBodyCell, TableLoading, TableEmpty,
} from '@km-design-system/react';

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
      <InputText label="Cari di Server" value={query} onValueChange={(q) => { setQuery(q); setPage(1); }} />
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

### Loading, Refetch & Error State

- **Initial Load vs Refetch**: Render `<TableLoading colSpan={jumlahKolom} />` di dalam `<TableBody>` hanya saat pemuatan awal ketika belum ada baris data. Saat berpindah halaman atau melakukan *refetch*, **biarkan baris lama tetap tampil** dan tambahkan `className={isRefetching ? 'kd:opacity-60 kd:pointer-events-none kd:transition-opacity' : ''}` pada `<Table>` agar tinggi tabel tidak melompat.
- **Error State**: Tidak ada komponen `TableError` terpisah; gunakan `<TableEmpty>` dengan pesan kesalahan, tombol coba ulang (`showCTA`, `ctaLabel="Coba Lagi"`, `onCtaClick={refetch}`), serta prop `icon` kustom bila diperlukan.

### Lebar Kolom, Truncation & Mobile

- **Responsivitas Mobile**: `<Table>` sudah membungkus elemen `<table>` dengan kontainer scroll horizontal otomatis sehingga tabel tetap dapat digeser ke samping di layar sempit tanpa merusak lebar halaman.
- **Lebar Kolom & Pemotongan Teks (*Truncation*)**: Tambahkan kelas lebar dan `kd:truncate` atau `kd:whitespace-nowrap` pada sel (misalnya `className="kd:max-w-48 kd:truncate"`), serta kunci kolom identitas di kiri dengan `sticky="left" bordered` dan kolom aksi di kanan dengan `sticky="right"`.

### Aksi per Baris & Baris Nonaktif

- **Isolasi Klik Baris (`stopPropagation`)**: Bila `<TableBodyRow onClick={...}>` digunakan untuk membuka detail saat baris diklik, panggil `e.stopPropagation()` pada tombol aksi atau menu kebab di dalam sel agar klik tombol tidak ikut memicu `onClick` baris.
- **Menonaktifkan Baris (`disabled`)**: Berikan prop `disabled` pada `<TableBodyRow disabled>` dan `<TableCheckboxBodyCell disabled>` untuk mencegah interaksi serta menandai baris dengan `aria-disabled="true"`.

### Virtual & Infinite Scroll

- **Tinggi Baris Seragam vs Dinamis**: Gunakan `virtual.itemHeight` untuk tinggi baris seragam (mis. `33` pada `<Table compact>` atau `48` pada tabel standar), atau `virtual.itemHeights: (index) => number` bila tinggi baris bervariasi. Hindari menggabungkan `<TableExpandableRow>` dengan `itemHeight` statis karena baris detail menyisipkan elemen `<tr>` tambahan; untuk data bertingkat di dalam virtual scroll, gunakan **`getSubRows`** karena sub-baris yang terbuka diratakan langsung ke dalam `visibleRows`.
- **Kombinasi Fitur**: Virtual scroll kompatibel penuh dengan pencarian (`bindSearch`), sort (`bindHeaderSort`), filter (`setFilter`), seleksi (`bindHeaderCheckbox`, `bindRowCheckbox`), tree (`getSubRows`), dan infinite scroll (`appendRows`). Saat virtual scroll aktif, paginasi halaman dilewati sehingga seluruh hasil filter tampil dalam satu aliran scroll.
- **Hubungan `containerHeight` dan `maxHeight`**: Nilai `virtual.containerHeight` (angka piksel, mis. `220`) menentukan tinggi area pandang virtual sekaligus menghasilkan prop `maxHeight: "220px"` dan `stickyHeader: true` pada `<Table>` melalui `bindVirtualScroll()`.

### TypeScript

`useTable<T>` dan `createTableController<T>` menginferensi tipe baris secara otomatis dari `rows` maupun lewat parameter generic eksplisit:

```ts
import { useTable } from '@km-design-system/react';

interface OrderRow {
  id: string;
  customer: string;
  amount: number;
  partner: { city: string };
}

const table = useTable<OrderRow>({
  rows: orders,
  getRowId: (row) => row.id,               // row bertipe OrderRow
  searchKeys: ['id', 'customer'],          // mendukung keyof OrderRow maupun dot-path string
  comparators: {
    amount: (a, b) => a.amount - b.amount, // a & b bertipe OrderRow
  },
});

// bindHeaderSort menerima keyof OrderRow ('id' | 'customer' | 'amount' | 'partner') maupun dot-path ('partner.city')
const sortProps = table.bindHeaderSort('amount');
```

## Referensi API Controller

### Opsi Konfigurasi (`TableControllerOptions<T>`)

`useTable<T>(optionsOrController)` (React, Vue 3, Vue 2) dan `createTableController<T>(options)` (semua 5 framework) menerima opsi berikut:

| Opsi | Tipe | Default | Deskripsi |
| :--- | :--- | :--- | :--- |
| `rows` / `data` | `T[]` | `[]` | Array data sumber untuk tabel (`rows` diprioritaskan; `data` tersedia sebagai alias). |
| `getRowId` | `(row: T, index: number) => string` | `row.id !== undefined ? String(row.id) : String(index)` | Penentu ID unik per baris untuk seleksi checkbox, ekspansi baris, dan deduplikasi `appendRows`. |
| `getSubRows` | `(row: T) => T[] \| undefined` | `undefined` | Pengambil sub-baris anak untuk tabel pohon hierarkis (*tree table*). Sub-baris yang induknya terbuka otomatis diratakan ke `visibleRows`. |
| `searchKeys` | `Array<keyof T \| string>` | `Object.keys(row)` | Daftar key properti yang dicocokkan saat pencarian `setQuery`. Mendukung properti langsung maupun *nested dot-path* (mis. `'partner.warehouse.city'`). |
| `initialQuery` | `string` | `''` | Kata kunci pencarian awal. |
| `initialFilters` | `Record<string, string>` | `{}` | Peta filter kriteria kolom awal (mis. `{ status: 'Selesai', courier: 'JNE' }`). |
| `filterFn` | `(row: T) => boolean` | `undefined` | Fungsi predikat filter kustom tambahan untuk setiap baris sumber. |
| `initialSortKey` | `keyof T \| string` | `''` | Key kolom yang diurutkan pada saat inisialisasi. |
| `initialSortDirection` | `'asc' \| 'desc' \| 'none'` | `'none'` | Arah urutan awal. |
| `comparators` | `Record<string, (a: T, b: T) => number>` | `undefined` | Peta fungsi comparator kustom per key kolom untuk menggantikan `Intl.Collator` bawaan pada kolom tertentu. |
| `initialPage` | `number` | `1` | Nomor halaman aktif awal (1-indexed). |
| `initialPageSize` | `number` | `10` | Jumlah baris per halaman pada mode paginasi. |
| `initialSelectedIds` | `string[]` | `[]` | Daftar ID baris yang terpilih saat inisialisasi (dan dipulihkan saat `reset()`). |
| `initialExpandedIds` | `string[]` | `[]` | Daftar ID baris yang terbuka (*expanded*) saat inisialisasi. |
| `defaultExpandAll` | `boolean` | `false` | Jika `true`, membuka seluruh baris yang memiliki detail/sub-rows saat inisialisasi dan saat `reset()`. |
| `rowSpanKeys` | `Array<keyof T \| string>` | `undefined` | Daftar key kolom berurutan (kiri-ke-kanan) yang dihitung matriks `rowSpan` otomatisnya pada `visibleRows`. |
| `virtual` | `TableVirtualConfig` | `undefined` | Konfigurasi virtual scroll: `{ enabled?: boolean; itemHeight?: number; itemHeights?: ReadonlyArray<number> \| ((index: number) => number); containerHeight?: number; overscan?: number }`. |
| `infinite` | `TableInfiniteConfig` | `undefined` | Konfigurasi infinite scroll: `{ enabled?: boolean; hasMore?: boolean; threshold?: number; onLoadMore?: () => void \| Promise<void> }`. |

### Binder Komponen (`table.bind*()`)

Setiap metode `bind*()` mengembalikan objek props yang siap di-spread ke komponen target (`{...table.bind*()}` di React/Svelte, `v-bind="table.bind*()"` di Vue 3/Vue 2):

| Binder & Signature | Props yang Dikembalikan | Target Komponen | Perilaku |
| :--- | :--- | :--- | :--- |
| `bindSearch()` | `{ value: string, onValueChange: (q: string) => void }` | `<InputText>` | Menghubungkan input pencarian ke `query` dan memanggil `setQuery(q)` saat pengguna mengetik. |
| `bindHeaderSort(key)` | `{ sortable: true, sortDirection: 'asc' \| 'desc' \| 'none', onSort: () => void }` | `<TableHeaderCell>` | Mengaktifkan tombol sort pada header kolom `key`, menampilkan panah saat `sortKey === key`, dan memutar siklus `'asc' → 'desc' → 'none'`. |
| `bindHeaderCheckbox()` | `{ checked: boolean, indeterminate: boolean, onCheckedChange: (checked: boolean) => void }` | `<TableCheckboxHeaderCell>` | Menampilkan status centang/`indeterminate` untuk baris pada halaman aktif (`visibleIds`) dan memanggil `toggleAllVisible(checked)`. |
| `bindRow(id)` | `{ selected: boolean, expanded: boolean }` | `<TableBodyRow>` | Menandai baris dengan `aria-selected`, warna latar terpilih, dan atribut `data-expanded`. |
| `bindRowCheckbox(id)` | `{ checked: boolean, onCheckedChange: (checked: boolean) => void }` | `<TableCheckboxBodyCell>` | Menghubungkan checkbox baris ke `selectedIds` dan memanggil `toggleRow(id, checked)`. |
| `bindExpandTrigger(id)` | `{ expanded: boolean, expandable: boolean, depth: number, onToggle: () => void }` | `<TableExpandCell>` | Mengatur rotasi chevron, `aria-expanded`, indentasi pohon `depth * 20px`, visibilitas tombol (`expandable: meta.hasChildren` pada mode `getSubRows`), dan `toggleExpand(id)`. |
| `bindExpandableRow(id, colSpan = 5)` | `{ expanded: boolean, colSpan: number }` | `<TableExpandableRow>` | Menampilkan atau menyembunyikan baris panel detail di bawah baris induk dengan `colSpan` sesuai jumlah kolom tabel. |
| `bindPagination()` | `{ currentPage: number, totalPages: number, onPageChange: (nextPage: number) => void }` | `<Pagination>` | Menghubungkan komponen paginasi ke halaman aktif dan memanggil `setPage(nextPage)`. |
| `bindVirtualScroll()` | `{ stickyHeader: true, maxHeight: string, onScroll: (event) => void }` | `<Table>` | Mengunci header tetap sticky, mengatur `maxHeight: "${containerHeight}px"`, memperbarui `scrollTop` virtual window, dan memicu `triggerLoadMore()` bila infinite scroll aktif. |
| `bindInfiniteScroll()` | `{ reachEndThreshold: number, onReachEnd: () => void, onScroll: (event) => void }` | `<Table>` | Memicu `triggerLoadMore()` saat kontainer tabel di-scroll mendekati batas bawah (`threshold`, default `64px`). |

### State Snapshot (`TableSnapshot<T>`)

Di **React**, seluruh properti snapshot dapat diakses langsung pada objek hasil `const table = useTable(...)` (mis. `table.visibleRows` maupun `table.state.visibleRows`). Di **Vue 3**, `const { state: snap } = useTable(...)` mengembalikan ref reaktif. Di **Vue 2**, `table.state` adalah objek reaktif. Di **Svelte & Angular**, ambil snapshot melalui `table.getState()`.

**Data**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `visibleRows` (`rows`) | `T[]` | Baris yang tampil pada halaman aktif setelah melewati filter, pencarian, pengurutan, paginasi, dan perataan sub-baris `getSubRows` yang sedang terbuka. |
| `virtualRows` | `T[]` | Irisan `visibleRows` di dalam rentang `virtualWindow` saat `virtual.enabled: true` (sama dengan `visibleRows` bila virtual scroll nonaktif). |
| `allRows` | `T[]` | Seluruh baris sumber sebelum difilter atau dicari. |
| `filteredRows` | `T[]` | Seluruh baris yang lolos filter kriteria (`filters`), `filterFn`, dan pencarian `query` sebelum dipotong halaman. |
| `sortedRows` | `T[]` | Baris `filteredRows` setelah diurutkan berdasarkan `sortKey` dan `sortDirection` (termasuk pengurutan rekursif pada `getSubRows`). |
| `visibleIds` | `string[]` | Daftar ID unik (`getRowId`) dari setiap baris di `visibleRows`. |
| `isEmpty` | `boolean` | Bernilai `true` jika `visibleRows.length === 0`. |

**Pencarian & Filter**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `query` | `string` | Kata kunci pencarian aktif saat ini. |
| `filters` | `Record<string, string>` | Salinan objek filter kriteria kolom yang sedang aktif. |

**Sort**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `sortKey` | `string` | Key kolom yang sedang diurutkan (`''` ketika `sortDirection === 'none'`). |
| `sortDirection` | `'asc' \| 'desc' \| 'none'` | Arah pengurutan aktif saat ini. |

**Paginasi**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `currentPage` (`page`) | `number` | Nomor halaman aktif saat ini (`1..totalPages`). |
| `pageSize` | `number` | Jumlah baris maksimal per halaman. |
| `totalPages` | `number` | Total halaman hasil paginasi (minimal `1`; selalu `1` saat virtual atau infinite scroll aktif). |
| `totalItems` | `number` | Jumlah total baris di `sortedRows` sebelum dipotong paginasi. |
| `hasNext` / `hasPrev` | `boolean` | Menandakan ketersediaan halaman berikutnya (`currentPage < totalPages`) atau sebelumnya (`currentPage > 1`). |

**Seleksi**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `selectedIds` | `string[]` | Daftar seluruh ID baris yang sedang terpilih lintas halaman. |
| `selectionState` | `SelectionState` | Status seleksi untuk baris di halaman aktif (`visibleIds`): `{ checked: boolean; indeterminate: boolean; count: number }`. |

**Ekspansi & Merge**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `expandedIds` | `string[]` | Daftar seluruh ID baris yang sedang terbuka (*expanded*). |
| `rowMeta` | `Record<string, TableRowMeta>` | Metadata hierarki per ID baris di `visibleRows`: `{ id: string; depth: number; hasChildren: boolean; isExpanded: boolean; parentId?: string }` (`depth` dimulai dari `0` untuk baris akar). |
| `rowSpans` | `Record<string, number[]>` | Matriks hasil `computeTableRowSpans(visibleRows, rowSpanKeys)` untuk setiap key di `rowSpanKeys` (`>= 1` untuk sel anchor, `0` untuk sel yang di-merge ke atas). |

**Virtual & Infinite**

| Properti State | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `virtualWindow` | `VirtualWindowResult` | Geometri virtual scroll: `{ startIndex: number; endIndex: number; virtualItems: Array<{ index, start, size, end }>; paddingTop: number; paddingBottom: number; totalHeight: number; clampedScrollTop: number }`. |
| `scrollTop` | `number` | Posisi scroll vertikal saat ini yang sudah dibatasi ke rentang `[0, maxScroll]`. |
| `containerHeight` | `number` | Tinggi viewport kontainer virtual scroll dalam piksel (default `400`). |
| `hasMore` | `boolean` | Menandakan apakah masih tersedia batch data berikutnya pada infinite scroll. |
| `isLoadingMore` | `boolean` | Bernilai `true` selama `triggerLoadMore()` sedang memuat batch baru. |

### Metode Controller (`table.*`)

**Data**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `setRows` | `(nextRows: T[]) => void` | Mengganti seluruh dataset sumber secara reaktif dan membersihkan ID di `selectedIds` / `expandedIds` yang sudah tidak ada pada dataset baru. |
| `appendRows` | `(nextRows: T[], opts?: { hasMore?: boolean; dedupe?: boolean }) => void` | Menambahkan batch baris baru di akhir dataset dengan deduplikasi ID (default `dedupe: true`), memperbarui `hasMore`, dan mematikan `isLoadingMore` tanpa mereset posisi scroll atau seleksi. |

**Pencarian & Filter**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `setQuery` | `(nextQuery: string) => void` | Mengubah kata kunci pencarian serta mengembalikan `currentPage = 1` dan `scrollTop = 0`. |
| `setFilter` | `(key: keyof T \| string, value: string) => void` | Mengatur filter kriteria kolom (nilai `''` atau `'all'` menghapus filter untuk `key` tersebut) serta mengembalikan `currentPage = 1` dan `scrollTop = 0`. |
| `clearFilters` | `() => void` | Menghapus seluruh filter kriteria kolom serta mengembalikan `currentPage = 1` dan `scrollTop = 0`. |

**Sort**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `toggleSort` | `(key: keyof T \| string) => void` | Memutar urutan kolom `key` (`'asc' → 'desc' → 'none'`) serta mengembalikan `currentPage = 1` dan `scrollTop = 0`. |
| `setSort` | `(key: keyof T \| string, direction: 'asc' \| 'desc' \| 'none') => void` | Mengatur urutan kolom secara eksplisit serta mengembalikan `currentPage = 1` dan `scrollTop = 0`. |

**Paginasi**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `setPage` | `(nextPage: number) => void` | Berpindah ke halaman `nextPage` (dibatasi ke `1..totalPages`) dan mengembalikan `scrollTop = 0`. |
| `setPageSize` | `(nextSize: number) => void` | Mengubah jumlah baris per halaman serta mengembalikan `currentPage = 1` dan `scrollTop = 0`. |

**Seleksi**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `toggleRow` | `(id: string, checked?: boolean) => void` | Memilih atau membatalkan pilihan satu baris berdasarkan `id`. |
| `toggleAllVisible` | `(checked: boolean) => void` | Memilih atau membatalkan pilihan seluruh baris yang sedang tampil pada halaman aktif (`visibleIds`). |
| `clearSelection` | `() => void` | Mengosongkan seluruh `selectedIds` lintas halaman. |

**Ekspansi & Merge**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `isExpanded` | `(id: string) => boolean` | Memeriksa apakah baris `id` sedang terbuka (`expanded`). |
| `toggleExpand` | `(id: string, expanded?: boolean) => void` | Membuka atau menutup detail/sub-rows untuk baris `id`. |
| `expandAll` | `(ids?: string[]) => void` | Membuka seluruh baris yang dapat di-expand (atau daftar `ids` tertentu). |
| `collapseAll` | `() => void` | Menutup seluruh baris yang sedang terbuka. |
| `getCellRowSpan` | `(rowIndex: number, key: keyof T \| string) => number` | Mengembalikan nilai `rowSpan` untuk baris `rowIndex` pada kolom `key` (`>= 1` untuk sel anchor yang dirender, `0` untuk sel tertutup yang dilewati). |

**Virtual & Infinite**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `setScrollTop` | `(nextScrollTop: number) => void` | Memperbarui posisi `scrollTop` virtual window secara manual. |
| `setContainerHeight` | `(nextHeight: number) => void` | Memperbarui tinggi viewport `containerHeight` secara manual. |
| `setHasMore` | `(nextHasMore: boolean) => void` | Mengatur status `hasMore` pada infinite scroll. |
| `setLoadingMore` | `(loading: boolean) => void` | Mengatur status `isLoadingMore` secara manual. |
| `triggerLoadMore` | `() => void` | Memanggil `infinite.onLoadMore()` bila `hasMore === true` dan tidak sedang memuat batch lain. |

**Lifecycle**

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `getState` / `getSnapshot` | `() => TableSnapshot<T>` | Mengambil snapshot state terbaru yang ter-cache (*referentially stable*); `getSnapshot` seragam dengan `createFormController` & `createOverlayController`. |
| `subscribe` | `(listener: () => void) => () => void` | Mendaftarkan listener perubahan state; mengembalikan fungsi `unsubscribe`. |
| `reset` | `() => void` | Mengembalikan `query`, `filters`, `sortKey`, `sortDirection`, `page`, `pageSize`, `selectedIds`, `expandedIds`, `scrollTop`, `hasMore`, dan `isLoadingMore` ke nilai awal `options`. |
| `dispose` | `() => void` | Membersihkan seluruh subscriber controller (termasuk melepas observer `useTable` saat `beforeDestroy()` di Vue 2). |

### Fungsi Murni (`core-table` & `core-virtual`)

Ke-10 fungsi murni (`getTableCellValue`, `sortTableRows`, `filterTableRows`, `paginateTableRows`, `computeTableRowSpans`, `getSelectionState`, `toggleSelection`, `handleTableContainerScroll`, `getVirtualWindow`, dan `isNearScrollBottom`) bebas side-effect (SSR-safe) dan diekspor langsung dari `@km-design-system/{react,vue3,vue2,svelte,angular}`:

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `getTableCellValue` | `<T>(row: T, keyPath: keyof T \| string) => unknown` | Mengambil nilai sel dari objek baris; mendukung properti langsung maupun *nested dot-path* (mis. `'partner.address.city'`) dengan aman terhadap `null`/`undefined`. |
| `sortTableRows` | `<T>(rows: T[], sortKey: keyof T \| string, direction?: 'asc' \| 'desc', customComparator?: (a: T, b: T) => number) => T[]` | Mengurutkan salinan array menggunakan `Intl.Collator` (`{ numeric: true, sensitivity: 'base' }`), mendukung nested key path, custom comparator, dan penempatan `null`/`undefined` di akhir. |
| `filterTableRows` | `<T>(rows: T[], query: string, searchKeys?: Array<keyof T \| string>, getSubRows?: (row: T) => T[] \| undefined) => T[]` | Memfilter array secara *case-insensitive* terhadap `query` (mendukung nested key path dan pencocokan rekursif pada `getSubRows`). |
| `paginateTableRows` | `<T>(rows: T[], page?: number, pageSize?: number) => { data: T[]; totalPages: number; totalItems: number; currentPage: number; hasNext: boolean; hasPrev: boolean }` | Memotong array sesuai halaman dan menghitung metadata paginasi dengan batas aman (`1..totalPages`). |
| `computeTableRowSpans` | `<T>(rows: ReadonlyArray<T>, keys: ReadonlyArray<keyof T \| string>) => Record<string, number[]>` | Menghitung matriks `rowSpan` hierarkis (`>= 1` untuk baris anchor, `0` untuk sel yang di-merge ke atas). Kolom anak di kanan tidak pernah melintasi batas grup kolom induk di kirinya. |
| `getSelectionState` | `(ids: string[], selected: string[] \| ReadonlySet<string>) => { checked: boolean; indeterminate: boolean; count: number }` | Menghitung status checkbox header (`checked`, `indeterminate`, `count`) untuk sekumpulan ID baris yang tampil. |
| `toggleSelection` | `(selected: string[], ids: string[], checked: boolean) => string[]` | Menambahkan atau menghapus satu/banyak ID dari daftar seleksi tanpa duplikasi. |
| `handleTableContainerScroll` | `(event: unknown, onScroll?: (event: unknown) => void, onReachEnd?: () => void, reachEndThreshold?: number) => void` | Helper handler event `scroll` kontainer tabel yang meneruskan `onScroll(event)` dan memanggil `onReachEnd()` saat mendekati batas bawah. |
| `getVirtualWindow` | `(options: VirtualWindowOptions) => VirtualWindowResult` | Menghitung window baris yang terlihat (`startIndex`, `endIndex`, `virtualItems`, `paddingTop`, `paddingBottom`, `totalHeight`, `clampedScrollTop`) untuk tinggi baris seragam (`itemHeight`) maupun dinamis (`itemHeights`). |
| `isNearScrollBottom` | `(metrics: ScrollBottomMetrics \| null \| undefined, threshold?: number) => boolean` | Mendeteksi apakah `scrollHeight - (scrollTop + clientHeight) <= threshold` (default `64px`). |

```ts
import {
  getTableCellValue,
  sortTableRows,
  getVirtualWindow,
  isNearScrollBottom,
} from '@km-design-system/react';

// 1. Ambil nilai nested keyPath dengan aman
const city = getTableCellValue({ partner: { city: 'Bandung' } }, 'partner.city'); // 'Bandung'

// 2. Urutkan dengan custom comparator (mis. prioritas SLA)
const sorted = sortTableRows(orders, 'priority', 'asc', (a, b) => a.priorityRank - b.priorityRank);

// 3. Hitung virtual window
const win = getVirtualWindow({
  totalItems: 10000,
  itemHeight: 33,
  containerHeight: 220,
  scrollTop: 660,
  overscan: 2,
});

// 4. Cek apakah scroll sudah <= 64px dari batas bawah
const shouldLoadNext = isNearScrollBottom({ scrollTop: 1700, clientHeight: 220, scrollHeight: 1980 }, 64); // true
```

## Referensi API Komponen

Keluarga `Table` terdiri dari 18 komponen visual yang dikelompokkan ke dalam **Struktur** (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHeaderRow`, `TableBodyRow`), **Sel** (`TableHeaderCell`, `TableBodyCell`, `TableCellValue`, `TableNoHeaderCell`, `TableNoBodyCell`), **Seleksi** (`TableCheckboxHeaderCell`, `TableCheckboxBodyCell`), **Ekspansi** (`TableExpandCell`, `TableExpandableRow`), serta **State & Virtual** (`TableEmpty`, `TableLoading`, `TableVirtualSpacer`).

**Prop Umum Sel & Sub-komponen**

Prop berikut didukung oleh seluruh komponen sel (`TableHeaderCell`, `TableBodyCell`, `TableCheckboxHeaderCell`, `TableCheckboxBodyCell`, `TableNoHeaderCell`, `TableNoBodyCell`, `TableExpandCell`) serta elemen struktur sehingga tidak diulang pada setiap tabel di bawah:

| Prop | Tipe | Default | Berlaku Pada | Deskripsi |
| :--- | :--- | :--- | :--- | :--- |
| `colSpan` | `number` | `undefined` (`5` pada `TableEmpty`, `TableLoading`, `TableVirtualSpacer`, `TableExpandableRow`) | Seluruh komponen sel, `TableEmpty`, `TableLoading`, `TableVirtualSpacer`, `TableExpandableRow` | Jumlah kolom horizontal yang digabung. Pada `TableEmpty`, `TableLoading`, `TableVirtualSpacer`, dan `TableExpandableRow`, **isi dengan jumlah total kolom tabel Anda**. |
| `rowSpan` | `number` | `undefined` | Seluruh komponen sel (`Table*Cell`) | Jumlah baris vertikal yang digabung (`rowspan` HTML). |
| `sticky` | `'left' \| 'right'` | `undefined` | Seluruh komponen sel (`Table*Cell`) | Mengunci posisi kolom di tepi kiri (`left-0`) atau kanan (`right-0`) saat tabel di-scroll horizontal. |
| `bordered` | `boolean` | `false` | Seluruh komponen sel (`Table*Cell`) | Menampilkan garis batas vertikal di sisi kanan sel (berguna sebagai pemisah pada kolom `sticky="left"` atau header bertingkat). |
| `className` | `string` | `''` | Seluruh 18 komponen `Table*` | Kelas CSS tambahan untuk kustomisasi lebar, perataan, atau utilitas tampilan. |
| `children` | ` unknown` / Slot | `undefined` | `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHeaderRow`, `TableBodyRow`, `TableHeaderCell`, `TableBodyCell`, `TableExpandCell`, `TableExpandableRow`, `TableCellValue`, `TableEmpty` | Konten elemen anak atau slot di dalam komponen. |

### Struktur

::api{component="Table"}

::api{component="TableHeader"}

::api{component="TableBody"}

::api{component="TableFooter"}

::api{component="TableHeaderRow"}

::api{component="TableBodyRow"}

### Sel

::api{component="TableHeaderCell"}

::api{component="TableBodyCell"}

::api{component="TableCellValue"}

::api{component="TableNoHeaderCell"}

::api{component="TableNoBodyCell"}

### Seleksi

::api{component="TableCheckboxHeaderCell"}

::api{component="TableCheckboxBodyCell"}

### Ekspansi

::api{component="TableExpandCell"}

::api{component="TableExpandableRow"}

### State & Virtual

::api{component="TableEmpty"}

::api{component="TableLoading"}

::api{component="TableVirtualSpacer"}

## Aksesibilitas & Keyboard

Komponen `Table` mengimplementasikan spesifikasi [WAI-ARIA Table Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/table/) (tabel data semantik, bukan *ARIA Grid / Spreadsheet*):
- **Urutan Fokus `Tab` & Kolom Sticky**: Fokus keyboard (`Tab` / `Shift + Tab`) bergerak mengikuti urutan elemen interaktif di dalam DOM (`<TableCheckboxHeaderCell>`, `<TableHeaderCell sortable>`, `<TableExpandCell>`, `<TableCheckboxBodyCell>`, dan tombol aksi di dalam sel). Pengaturan `sticky="left"` atau `sticky="right"` hanya mengubah posisi visual tanpa mengubah urutan fokus tabulasi. Tombol panah (`ArrowUp` / `ArrowDown` / `PageUp` / `PageDown`) sengaja tidak dibajak untuk navigasi antar sel agar tetap berfungsi alami menggulir halaman maupun viewport virtual scroll.
- **Atribut & Pengumuman Screen Reader**:
  - `caption` pada `<Table caption="...">` dirender sebagai `<caption class="kd:sr-only">` — tersembunyi secara visual agar tampilan tetap bersih, namun selalu diumumkan sebagai nama tabel saat pembaca layar memasuki `<table>`.
  - `<TableHeaderCell sortable>` menyetel `aria-sort="ascending"`, `"descending"`, atau `"none"` pada elemen `<th>` (serta otomatis mengatur `scope="colgroup"` saat `colSpan > 1` dan `scope="col"` untuk kolom tunggal).
  - `<TableBodyRow>` menyetel `aria-selected="true" | "false"`, `aria-disabled="true"` (ketika `disabled={true}`), `data-expanded="true" | "false"`, serta `aria-rowindex` (1-based) yang berpasangan dengan `aria-rowcount` pada `<Table>` saat virtual scroll aktif (`ariaRowCount={-1}` ketika `hasMore === true`).
  - `<TableCheckboxHeaderCell>` menggunakan `<button role="checkbox" aria-checked="true" | "false" | "mixed">` sehingga status *indeterminate* selalu diumumkan sebagai `"mixed"`.
  - `<TableLoading>` merender kontainer `role="status" aria-live="polite"` dengan teks `label` untuk pembaca layar.

::keyboard{component="table"}

---
title: ListItem
family: Tampilan Data
apg:
order: 6
---

# List & ListItem (Composable List & Marker Primitive)

Komponen `List` (`role="list"`) dan `ListItem` (`role="listitem"`) merupakan keluarga komponen daftar composable ala shadcn/ui yang memisahkan konfigurasi penanda (`markerType`, `marker` / slot `#marker`, `index`, `dotTone`, `size`) dari struktur konten di dalamnya:
- Untuk **daftar sederhana** (`1, 2, 3`, `a, b, c`, `i, ii, iii`, `disc`, `check`), tulis teks langsung sebagai `children` dari `<ListItem>`.
- Untuk **baris terstruktur** (judul, deskripsi multi-baris, nilai metrik, atau badge/aksi di kanan), susun dengan sub-komponen **`ListItemContent`**, **`ListItemTitle`**, **`ListItemDescription`**, dan **`ListItemTrailing`** tanpa perlu merakit `div` manual.

## Contoh

:::scenario{id="list-item/markers" title="Mode Penanda (1, 2, 3 · a, b, c · i, ii, iii · Disc · Check)"}
Pilih `markerType` untuk mengatur gaya penanda daftar:
- **Ordered (Berurutan)**: `'decimal'` (`1. 2. 3.`), `'lower-alpha'` (`a. b. c.`), `'upper-alpha'` (`A. B. C.`), `'lower-roman'` (`i. ii. iii.`), `'upper-roman'` (`I. II. III.`). Di dalam `<List ordered>`, nomor urut dihitung otomatis lewat CSS counter `kd-list-item` (atau dapat ditentukan manual lewat prop `index`).
- **Unordered (Tak Berurutan)**: `'disc'` (`•`), `'circle'` (`◦`), `'square'` (`▪`), `'dash'` (`–`), `'check'` (`✓`), `'dot'`, atau `'none'`.
:::

:::scenario{id="list-item/custom" title="Composable ListItemContent, ListItemTitle, ListItemDescription & ListItemTrailing"}
Padukan prop/slot `marker` (emoji, teks, atau komponen) dengan `ListItemContent`, `ListItemTitle`, `ListItemDescription`, dan `ListItemTrailing` untuk merakit baris kaya informasi secara deklaratif.
:::

:::scenario{id="list-item/basic" title="Daftar Metrik dengan ListItemTitle & ListItemTrailing"}
Gunakan `ListItemTitle` dan `ListItemTrailing` di dalam `ListItem` untuk menampilkan pasangan label dan angka metrik (misalnya di dalam `Card`).
:::

## Referensi API

::api{component="ListItem"}

::api{component="List"}

::api{component="ListItemContent"}

::api{component="ListItemTitle"}

::api{component="ListItemDescription"}

::api{component="ListItemTrailing"}

## Aksesibilitas & Keyboard

::keyboard{component="list-item"}

::status{component="list-item"}

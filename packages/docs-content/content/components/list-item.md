---
title: ListItem
family: Tampilan Data
apg:
order: 6
---

# List & ListItem (Daftar Berurutan & Tak Berurutan)

Komponen `List` (`role="list"`) dan `ListItem` (`role="listitem"`) merupakan primitif daftar general-purpose yang memisahkan konfigurasi penanda (`markerType`, `marker` / slot `#marker`, `index`, `dotTone`, `size`) dari isi konten (`children` bebas tanpa pemotongan `truncate` paksa).

## 1. Mode Penanda: 1, 2, 3 (Ordered) & Bullet (Unordered) (`list-item/markers`)

Pilih `markerType` untuk mengatur gaya penanda daftar:
- **Ordered (Berurutan)**: `'decimal'` (`1. 2. 3.`), `'lower-alpha'` (`a. b. c.`), `'upper-alpha'` (`A. B. C.`), `'lower-roman'` (`i. ii. iii.`), `'upper-roman'` (`I. II. III.`). Di dalam `<List ordered>`, nomor urut dihitung otomatis lewat CSS counter `kd-list-item` (atau dapat ditentukan manual lewat prop `index`).
- **Unordered (Tak Berurutan)**: `'disc'` (`•`), `'circle'` (`◦`), `'square'` (`▪`), `'dash'` (`–`), `'check'` (`✓`), `'dot'`, atau `'none'`.

::scenario{id="list-item/markers" title="Mode Penanda (1, 2, 3 · a, b, c · i, ii, iii · Disc · Check)"}

## 2. Penanda Kustom (Emoji / Node / Slot `#marker`) (`list-item/custom`)

Gunakan prop `marker` (atau named slot `#marker` / `slot="marker"`) untuk mengganti penanda bawaan dengan emoji, teks bebas, atau komponen seperti `<Badge>`, sementara isi `children` bebas diisi teks maupun komposisi kustom.

::scenario{id="list-item/custom" title="Penanda Kustom (Emoji, Badge & Slot #marker)"}

## 3. Komposisi Baris dengan `dotTone` & `children` Bebas (`list-item/basic`)

Karena `children` tidak dikunci ke struktur tertentu, Anda dapat menaruh teks sederhana atau menyusun layout `flex justify-between` sendiri di dalam `children` (misalnya untuk daftar metrik di dalam `Card`).

::scenario{id="list-item/basic" title="Komposisi Baris dengan dotTone & children Bebas"}

## Referensi API (`ListItem`)

::api{component="ListItem"}

## Referensi API (`List`)

::api{component="List"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="list-item"}

## Status Verifikasi E2E

::status{component="list-item"}

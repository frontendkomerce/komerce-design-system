---
title: ListItem
family: Tampilan Data
apg:
order: 6
---

# List & ListItem (Daftar Berurutan, Tak Berurutan & Baris Interaktif)

Komponen `List` (`role="list"`) dan `ListItem` (`role="listitem"`) menyusun daftar berurutan (`1, 2, 3`, `a, b, c`, `i, ii, iii`), daftar tak berurutan (`disc`, `circle`, `square`, `dash`, `check`), penanda kustom (`marker` / slot `#marker` berupa emoji, teks, ikon, atau `ReactNode`), daftar metrik ringkas (`dotTone` + `badge` + `value`), maupun baris navigasi/seleksi interaktif (`description`, `trailing`, `selected`, `onClick`, `href`).

## 1. Daftar Metrik Ringkas (`list-item/basic`)

Gunakan `dotTone` (`series-1`, `series-2`, `series-3`, `primary`, `success`, `warning`, `destructive`, `muted`, `none`) atau `badge` bersama `value` untuk baris KPI dan kartu metrik.

::scenario{id="list-item/basic" title="Daftar Metrik (Dot & Badge)"}

## 2. Mode Penanda: 1, 2, 3 (Ordered) & Bullet (Unordered) (`list-item/markers`)

Pilih `markerType` untuk mengatur gaya penanda daftar:
- **Ordered (Berurutan)**: `'decimal'` (`1. 2. 3.`), `'lower-alpha'` (`a. b. c.`), `'upper-alpha'` (`A. B. C.`), `'lower-roman'` (`i. ii. iii.`), `'upper-roman'` (`I. II. III.`). Di dalam `<List ordered>`, nomor urut dihitung otomatis lewat CSS counter `kd-list-item` (atau dapat ditentukan manual lewat prop `index`).
- **Unordered (Tak Berurutan)**: `'disc'` (`•`), `'circle'` (`◦`), `'square'` (`▪`), `'dash'` (`–`), `'check'` (`✓`), `'dot'`, atau `'none'`.

::scenario{id="list-item/markers" title="Mode Penanda (1, 2, 3 · a, b, c · i, ii, iii · Disc · Check)"}

## 3. Penanda Kustom (Emoji / Node / Slot) & Baris Interaktif (`list-item/custom`)

Gunakan prop `marker` (atau named slot `#marker` / `slot="marker"`) untuk mengganti penanda bawaan dengan emoji, badge kustom, atau `ReactNode`, serta padukan dengan `description`, `trailing` (atau slot `#trailing`), `selected`, dan `onClick`.

::scenario{id="list-item/custom" title="Emoji / Custom Node Marker & Baris Multi-Line Interaktif"}

## Referensi API (`ListItem`)

::api{component="ListItem"}

## Referensi API (`List`)

::api{component="List"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="list-item"}

## Status Verifikasi E2E

::status{component="list-item"}

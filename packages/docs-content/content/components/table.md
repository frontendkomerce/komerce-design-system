---
title: Table
family: Tampilan Data
apg: https://www.w3.org/WAI/ARIA/apg/patterns/table/
order: 8
---

# Table (Tabel Data)

Komponen `Table` bersama sub-komponen `TableHeaderRow`, `TableHeaderCell`, `TableBodyRow`, `TableBodyCell`, `TableCheckboxHeaderCell`, `TableCheckboxBodyCell`, dan `TableCellValue` menyediakan tabel data dengan seleksi baris, status *indeterminate*, dan pengurutan kolom.

## 1. Seleksi & Pengurutan (`table/basic`)

Klik checkbox baris atau header untuk menyeleksi data, dan klik header kolom *Pelanggan* untuk mengganti arah pengurutan (`asc`/`desc`/`none`).

::scenario{id="table/basic" title="Seleksi & Pengurutan"}

## Referensi API

::api{component="Table"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="table"}

## Status Verifikasi E2E

::status{component="table"}

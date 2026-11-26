---
title: Spinner
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
order: 4
---

# Spinner (Indikator Muat)

Komponen `Spinner` menampilkan indikator proses pemuatan dengan peran aksesibilitas `role="status"` dan `aria-live="polite"`.

## 1. Pemakaian Dasar (`spinner/basic`)

Sertakan teks label melalui `children` dan `ariaLabel` agar pembaca layar mengumumkan status pemuatan.

::scenario{id="spinner/basic" title="Pemakaian Dasar"}

## 2. Ukuran & Varian (`spinner/variants`)

Gunakan prop `size` (`12`, `16`, `24`, `32`), `variant`, dan `track` untuk menyesuaikan tampilan indikator.

::scenario{id="spinner/variants" title="Ukuran & Varian"}

## Referensi API

::api{component="Spinner"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="spinner"}

## Status Verifikasi E2E

::status{component="spinner"}

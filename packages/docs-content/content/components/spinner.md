---
title: Spinner
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
order: 4
---

# Spinner (Indikator Muat)

Komponen `Spinner` menampilkan indikator proses pemuatan dengan peran aksesibilitas `role="status"` dan `aria-live="polite"`.

## Contoh

:::scenario{id="spinner/basic" title="Pemakaian Dasar"}
Sertakan teks label melalui `children` dan `ariaLabel` agar pembaca layar mengumumkan status pemuatan.
:::

:::scenario{id="spinner/variants" title="Ukuran & Varian"}
Gunakan prop `size` (`12`, `16`, `24`, `32`), `variant`, dan `track` untuk menyesuaikan tampilan indikator.
:::

## Referensi API

::api{component="Spinner"}

## Aksesibilitas & Keyboard

::keyboard{component="spinner"}

::status{component="spinner"}

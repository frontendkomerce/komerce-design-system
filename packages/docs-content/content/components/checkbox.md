---
title: Checkbox
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
order: 1
---

# Checkbox (Kotak Centang)

Komponen `Checkbox` digunakan untuk pilihan biner maupun multi-pilihan, termasuk status sebagian terpilih (*indeterminate* / `aria-checked="mixed"`). Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh diambil langsung dari file skenario asli saat build.

## Contoh

:::scenario{id="checkbox/basic" title="Pemakaian Dasar"}
Klik kotak centang atau tekan `Space` saat fokus berada pada kontrol untuk mengubah status centang secara terkontrol melalui `checked` dan `onCheckedChange`.
:::

:::scenario{id="checkbox/indeterminate" title="Status Indeterminate (Pilih Semua)"}
Saat hanya sebagian item anak terpilih, checkbox induk menampilkan status *indeterminate* (`aria-checked="mixed"`). Klik checkbox induk untuk memilih atau membatalkan seluruh item sekaligus.
:::

:::scenario{id="checkbox/states" title="Ukuran & Kondisi"}
Gunakan prop `size` (`small`, `medium`, `large`), `disabled` untuk menonaktifkan interaksi, serta `error` dan `errorMessage` untuk menampilkan umpan balik validasi.
:::

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@km-design-system/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="Checkbox"}

## Aksesibilitas & Keyboard

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="checkbox"}

::status{component="checkbox"}

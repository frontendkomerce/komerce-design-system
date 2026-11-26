---
title: Checkbox
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
order: 1
---

# Checkbox (Kotak Centang)

Komponen `Checkbox` digunakan untuk pilihan biner maupun multi-pilihan, termasuk status sebagian terpilih (*indeterminate* / `aria-checked="mixed"`). Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh diambil langsung dari file skenario asli saat build.

## 1. Pemakaian Dasar (`checkbox/basic`)

Klik kotak centang atau tekan `Space` saat fokus berada pada kontrol untuk mengubah status centang secara terkontrol melalui `checked` dan `onCheckedChange`.

::scenario{id="checkbox/basic" title="Pemakaian Dasar"}

## 2. Status Indeterminate (`checkbox/indeterminate`)

Saat hanya sebagian item anak terpilih, checkbox induk menampilkan status *indeterminate* (`aria-checked="mixed"`). Klik checkbox induk untuk memilih atau membatalkan seluruh item sekaligus.

::scenario{id="checkbox/indeterminate" title="Status Indeterminate (Pilih Semua)"}

## 3. Ukuran & Kondisi (`checkbox/states`)

Gunakan prop `size` (`small`, `medium`, `large`), `disabled` untuk menonaktifkan interaksi, serta `error` dan `errorMessage` untuk menampilkan umpan balik validasi.

::scenario{id="checkbox/states" title="Ukuran & Kondisi"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="Checkbox"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="checkbox"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="checkbox"}

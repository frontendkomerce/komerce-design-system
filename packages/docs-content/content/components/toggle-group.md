---
title: ToggleGroup
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
order: 5
---

# ToggleGroup (Grup Tombol Alih)

Komponen `ToggleGroup` mengelompokkan beberapa komponen `Toggle` dalam satu wadah terpadu dengan batas visual menyatu dan navigasi keyboard antar tombol. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh dibaca langsung dari file skenario asli saat waktu build.

## 1. Pemakaian Dasar (`toggle-group/basic`)

Klik salah satu tombol di dalam grup untuk memilih rentang waktu aktif, atau gunakan tombol panah `ArrowRight`/`ArrowLeft` untuk memindahkan fokus di antara tombol `Toggle`.

::scenario{id="toggle-group/basic" title="Pemakaian Dasar"}

## 2. Variasi Ukuran (`toggle-group/sizes`)

Atur prop `size` (`small`, `medium`, `large`) secara serasi pada `ToggleGroup` beserta seluruh `Toggle` di dalamnya untuk menyesuaikan tinggi grup dengan konteks tata letak.

::scenario{id="toggle-group/sizes" title="Variasi Ukuran"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="ToggleGroup"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) dengan navigasi panah di dalam wadah `role="group"`. Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="toggle-group"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="toggle-group"}

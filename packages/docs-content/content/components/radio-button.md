---
title: RadioButton
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
order: 2
---

# RadioButton (Tombol Radio)

Komponen `RadioButton` memungkinkan pengguna memilih satu opsi eksklusif dari sekumpulan pilihan yang memiliki atribut `name` yang sama. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh diambil langsung dari file skenario asli saat waktu build.

## 1. Pemakaian Dasar (`radio-button/basic`)

Pilih salah satu metode pengiriman dengan klik atau gunakan tombol panah keyboard (`ArrowDown`/`ArrowUp`) saat fokus berada di dalam grup radio. Pilihan aktif langsung tersinkronisasi pada penanda status.

::scenario{id="radio-button/basic" title="Pemakaian Dasar"}

## 2. Ukuran & Kondisi (`radio-button/states`)

Gunakan prop `size` (`small`, `medium`, `large`) untuk menyesuaikan skala visual, `disabled` untuk menonaktifkan opsi tertentu, serta `error` dan `errorMessage` untuk menandai validasi yang gagal (`aria-invalid="true"`).

::scenario{id="radio-button/states" title="Ukuran & Kondisi"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="RadioButton"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="radio-button"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="radio-button"}

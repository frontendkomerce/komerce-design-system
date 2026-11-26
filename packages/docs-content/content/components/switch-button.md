---
title: SwitchButton
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
order: 3
---

# SwitchButton (Tombol Sakelar)

Komponen `SwitchButton` menyediakan kontrol biner aktif/nonaktif dengan peran ARIA `role="switch"` untuk pengaturan yang efeknya langsung berlaku. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh diambil langsung dari file skenario asli saat waktu build.

## 1. Pemakaian Dasar (`switch-button/basic`)

Klik sakelar di bawah atau tekan `Space`/`Enter` saat fokus berada pada tombol untuk mengubah status notifikasi pesanan secara terkontrol.

::scenario{id="switch-button/basic" title="Pemakaian Dasar"}

## 2. Ukuran & Kondisi (`switch-button/states`)

Gunakan prop `size` (`small`, `medium`, `large`) untuk memilih dimensi sakelar, `labelPosition="left"` untuk menempatkan label di sisi kiri, dan `disabled` untuk menonaktifkan interaksi.

::scenario{id="switch-button/states" title="Ukuran & Kondisi"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="SwitchButton"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="switch-button"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="switch-button"}

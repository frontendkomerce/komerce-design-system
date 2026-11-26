---
title: Toggle
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/button/
order: 4
---

# Toggle (Tombol Alih)

Komponen `Toggle` adalah tombol dua keadaan (*pressed* dan *unpressed*) yang digunakan untuk mengaktifkan atau menonaktifkan opsi secara langsung, misalnya pemformatan teks atau mode tampilan. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh dibaca langsung dari file skenario asli saat waktu build.

## 1. Pemakaian Dasar (`toggle/basic`)

Klik tombol di bawah atau tekan `Space`/`Enter` saat tombol fokus untuk mengubah status `aria-pressed` antara aktif dan nonaktif secara terkontrol melalui prop `pressed` dan callback `onPressedChange`.

::scenario{id="toggle/basic" title="Pemakaian Dasar"}

## 2. Ukuran & Status Nonaktif (`toggle/sizes`)

Gunakan prop `size` (`small`, `medium`, `large`) untuk menyesuaikan dimensi tombol dengan kepadatan antarmuka. Saat `disabled` bernilai `true`, tombol tidak dapat menerima klik maupun fokus keyboard.

::scenario{id="toggle/sizes" title="Ukuran & Status Nonaktif"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="Toggle"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) untuk *toggle button* (`aria-pressed`). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="toggle"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="toggle"}

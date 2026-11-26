---
title: FAB
family: Tindakan
apg: https://www.w3.org/WAI/ARIA/apg/patterns/button/
order: 2
---

# FAB (Floating Action Button)

Komponen `FAB` menampilkan tombol tindakan utama berbentuk lingkaran atau pil (*extended*) yang menonjol di antarmuka Komerce Design System. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap contoh kode diambil langsung dari file skenario asli saat build.

## 1. Pemakaian Dasar (`fab/basic`)

Gunakan `placement="inline"` untuk menempatkan `FAB` di dalam alur tata letak biasa. Klik tombol atau tekan `Enter`/`Space` saat fokus untuk memicu *event handler*.

::scenario{id="fab/basic" title="Pemakaian Dasar"}

## 2. Varian & Ukuran (`fab/variants`)

`FAB` mendukung tiga varian visual (`primary`, `secondary`, `outline`) serta empat ukuran (`small`, `regular`, `large`, dan `extended` dengan label teks).

::scenario{id="fab/variants" title="Varian & Ukuran"}

## 3. Status Nonaktif (`fab/disabled`)

Saat `disabled` bernilai `true`, tombol tidak merespons interaksi klik maupun aktivasi keyboard.

::scenario{id="fab/disabled" title="Status Nonaktif (Disabled)"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="FAB"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="fab"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="fab"}

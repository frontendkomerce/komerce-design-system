---
title: Button
family: Tindakan
apg: https://www.w3.org/WAI/ARIA/apg/patterns/button/
order: 1
---

# Button (Tombol Tindakan)

Komponen `Button` digunakan untuk memicu tindakan utama maupun sekunder di dalam antarmuka Komerce Design System. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh dibaca langsung dari file skenario asli saat waktu build.

## 1. Pemakaian Dasar (`button/basic`)

Klik tombol di bawah atau tekan `Enter`/`Space` saat tombol fokus untuk memverifikasi bahwa komponen telah terpasang secara native dan menjalankan *event handler* secara langsung.

::scenario{id="button/basic" title="Pemakaian Dasar"}

## 2. Varian Visual (`button/variants`)

Gunakan prop `variant` (`primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`) sesuai hierarki tindakan pada halaman.

::scenario{id="button/variants" title="Varian Visual"}

## 3. Status Nonaktif (`button/disabled`)

Saat `disabled` bernilai `true`, tombol tidak dapat menerima fokus klik maupun memicu *event handler*.

::scenario{id="button/disabled" title="Status Nonaktif (Disabled)"}

## 4. Pemicu Notifikasi (`toast/basic`)

Tombol sering dipakai untuk memicu umpan balik melalui `createOverlayController` dan `ToastViewport`. Notifikasi muncul di sudut kanan atas *viewport* browser, bukan terkurung di dalam kotak demo.

::scenario{id="toast/basic" title="Pemicu Notifikasi (Toast)"}

## 5. Pemicu Modal (`dialog/basic`)

Untuk tindakan yang membutuhkan konfirmasi atau input modal, tombol membuka `Dialog`. Dialog menutupi seluruh layar, mengunci *scroll* halaman, menjebak fokus (*focus trap*), menutup saat tombol `Escape` atau backdrop diklik (sesuai konfigurasi), dan mengembalikan fokus ke tombol pemicu.

::scenario{id="dialog/basic" title="Pemicu Modal (Dialog)"}

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@komerce-design/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="Button"}

## Interaksi Keyboard & Aksesibilitas

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) dan interaksi overlay terkait. Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="button"}

## Status Verifikasi E2E

Status pengujian di bawah dibaca dari laporan JSON hasil eksekusi Playwright (`dist/status/<fw>.json`) untuk framework aktif.

::status{component="button"}

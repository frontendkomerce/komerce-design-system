---
title: Button
family: Tindakan
apg: https://www.w3.org/WAI/ARIA/apg/patterns/button/
order: 1
---

# Button (Tombol Tindakan)

Komponen `Button` digunakan untuk memicu tindakan utama maupun sekunder di dalam antarmuka Komerce Design System, mendukung 6 varian visual (`primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`), ikon kiri/kanan, serta integrasi penuh dengan `Dialog` dan `Toast`.

## Contoh

:::scenario{id="button/basic" title="Pemakaian Dasar"}
Klik tombol di bawah atau tekan `Enter`/`Space` saat tombol fokus untuk memverifikasi bahwa komponen telah terpasang secara native dan menjalankan *event handler* secara langsung.
:::

:::scenario{id="button/variants" title="Varian Visual"}
Gunakan prop `variant` (`primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`) sesuai hierarki tindakan pada halaman.
:::

:::scenario{id="button/disabled" title="Status Nonaktif (Disabled)"}
Saat `disabled` bernilai `true`, tombol tidak dapat menerima fokus klik maupun memicu *event handler*.
:::

:::scenario{id="toast/basic" title="Pemicu Notifikasi (Toast)"}
Tombol sering dipakai untuk memicu umpan balik melalui `createOverlayController` dan `ToastViewport`. Notifikasi muncul di sudut kanan atas *viewport* browser, bukan terkurung di dalam kotak demo.
:::

:::scenario{id="dialog/basic" title="Pemicu Modal (Dialog)"}
Untuk tindakan yang membutuhkan konfirmasi atau input modal, tombol membuka `Dialog`. Dialog menutupi seluruh layar, mengunci *scroll* halaman, menjebak fokus (*focus trap*), menutup saat tombol `Escape` atau backdrop diklik (sesuai konfigurasi), dan mengembalikan fokus ke tombol pemicu.
:::

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@km-design-system/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="Button"}

## Aksesibilitas & Keyboard

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) dan interaksi overlay terkait. Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="button"}

::status{component="button"}

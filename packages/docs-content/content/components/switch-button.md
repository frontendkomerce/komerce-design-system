---
title: SwitchButton
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
order: 3
---

# SwitchButton (Tombol Sakelar)

Komponen `SwitchButton` menyediakan kontrol biner aktif/nonaktif dengan peran ARIA `role="switch"` untuk pengaturan yang efeknya langsung berlaku. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh diambil langsung dari file skenario asli saat waktu build.

## Contoh

:::scenario{id="switch-button/basic" title="Pemakaian Dasar"}
Klik sakelar di bawah atau tekan `Space`/`Enter` saat fokus berada pada tombol untuk mengubah status notifikasi pesanan secara terkontrol.
:::

:::scenario{id="switch-button/states" title="Ukuran & Kondisi"}
Gunakan prop `size` (`small`, `medium`, `large`) untuk memilih dimensi sakelar, `labelPosition="left"` untuk menempatkan label di sisi kiri, dan `disabled` untuk menonaktifkan interaksi.
:::

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@km-design-system/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="SwitchButton"}

## Aksesibilitas & Keyboard

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="switch-button"}

::status{component="switch-button"}

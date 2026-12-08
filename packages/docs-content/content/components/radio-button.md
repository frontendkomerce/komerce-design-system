---
title: RadioButton
family: Seleksi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
order: 2
---

# RadioButton (Tombol Radio)

Komponen `RadioButton` memungkinkan pengguna memilih satu opsi eksklusif dari sekumpulan pilihan yang memiliki atribut `name` yang sama. Halaman ini dirender secara native untuk framework terpilih tanpa `iframe`, dan setiap kode contoh diambil langsung dari file skenario asli saat waktu build.

## Contoh

:::scenario{id="radio-button/basic" title="Pemakaian Dasar"}
Pilih salah satu metode pengiriman dengan klik atau gunakan tombol panah keyboard (`ArrowDown`/`ArrowUp`) saat fokus berada di dalam grup radio. Pilihan aktif langsung tersinkronisasi pada penanda status.
:::

:::scenario{id="radio-button/states" title="Ukuran & Kondisi"}
Gunakan prop `size` (`small`, `medium`, `large`) untuk menyesuaikan skala visual, `disabled` untuk menonaktifkan opsi tertentu, serta `error` dan `errorMessage` untuk menandai validasi yang gagal (`aria-invalid="true"`).
:::

## Referensi API

Tabel di bawah dihasilkan langsung dari tipe publik paket `@km-design-system/<fw>` (`library/<fw>/dist`) beserta deskripsi tiap prop.

::api{component="RadioButton"}

## Aksesibilitas & Keyboard

Perilaku keyboard mengikuti pola [WAI-ARIA Authoring Practices Guide (APG) — Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/). Setiap baris di bawah terhubung langsung ke kasus uji e2e Playwright.

::keyboard{component="radio-button"}

::status{component="radio-button"}

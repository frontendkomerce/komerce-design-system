---
title: Toast
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
order: 2
---

# Toast (Notifikasi Mengambang)

Komponen `Toast` bersama `ToastViewport` dan `createOverlayController` menampilkan notifikasi singkat di sudut *viewport* browser tanpa mengganggu alur kerja pengguna.

## Contoh

:::scenario{id="toast/basic" title="Notifikasi Mengambang"}
Klik tombol untuk memicu `Toast` di sudut kanan atas *viewport* melalui `createOverlayController`.
:::

:::scenario{id="toast/variants" title="Varian Status"}
Gunakan prop `type` (`success`, `info`, `warning`, `error`) untuk membedakan tingkat kepentingan pesan.
:::

## Referensi API

::api{component="Toast"}

## Aksesibilitas & Keyboard

::keyboard{component="toast"}

::status{component="toast"}

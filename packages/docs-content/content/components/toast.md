---
title: Toast
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
order: 2
---

# Toast (Notifikasi Mengambang)

Komponen `Toast` bersama `ToastViewport` dan `createOverlayController` menampilkan notifikasi singkat di sudut *viewport* browser tanpa mengganggu alur kerja pengguna.

## 1. Notifikasi Mengambang (`toast/basic`)

Klik tombol untuk memicu `Toast` di sudut kanan atas *viewport* melalui `createOverlayController`.

::scenario{id="toast/basic" title="Notifikasi Mengambang"}

## 2. Varian Status (`toast/variants`)

Gunakan prop `type` (`success`, `info`, `warning`, `error`) untuk membedakan tingkat kepentingan pesan.

::scenario{id="toast/variants" title="Varian Status"}

## Referensi API

::api{component="Toast"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="toast"}

## Status Verifikasi E2E

::status{component="toast"}

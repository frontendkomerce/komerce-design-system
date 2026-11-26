---
title: AlertDialog
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
order: 1
---

# AlertDialog (Dialog Konfirmasi)

Komponen `AlertDialog` menampilkan modal konfirmasi penting (`role="alertdialog"`) yang mengunci *scroll* halaman, menjebak fokus keyboard (*focus trap*), menutup saat tombol `Escape` ditekan, dan mengembalikan fokus ke tombol pemicu.

## 1. Konfirmasi Destruktif (`alert-dialog/basic`)

Gunakan `destructive={true}` untuk tindakan berisiko tinggi seperti menghapus data permanen.

::scenario{id="alert-dialog/basic" title="Konfirmasi Destruktif"}

## 2. Konfirmasi Tindakan Umum (`alert-dialog/confirm`)

Gunakan `destructive={false}` dengan `onConfirm` dan `onCancel` untuk menangkap keputusan pengguna.

::scenario{id="alert-dialog/confirm" title="Konfirmasi Tindakan Umum"}

## Referensi API

::api{component="AlertDialog"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="alert-dialog"}

## Status Verifikasi E2E

::status{component="alert-dialog"}

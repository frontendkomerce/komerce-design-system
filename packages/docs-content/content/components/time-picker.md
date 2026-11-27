---
title: TimePicker
family: Formulir & Input
apg: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
order: 7
---

# TimePicker (Pemilih Waktu & Rentang Waktu)

Komponen `TimePicker` memungkinkan pemilihan jam, menit, dan detik dalam format 24 jam atau 12 jam (`use12Hours`), mendukung pemilihan waktu tunggal (`mode="single"`) maupun rentang waktu dua panel (`mode="range"`, mis. `'09:00 – 17:00'`), input teks langsung (`editable`), serta pembatasan rentang waktu operasional (`minTime`, `maxTime`, `disabledTime`).

## Contoh

:::scenario{id="time-picker/basic" title="Pemakaian Dasar (Mode Single)"}
Klik kolom pemicu untuk membuka pemilih jam, lalu pilih jam dan menit yang diinginkan.
:::

:::scenario{id="time-picker/range" title="Rentang Waktu (Mode Range)"}
Gunakan `mode="range"` untuk memilih rentang waktu mulai (`Start`) dan selesai (`End`) berdampingan dalam satu pop-over. Panel `End` secara otomatis menonaktifkan pilihan jam/menit yang lebih awal dari waktu `Start` terpilih.
:::

:::scenario{id="time-picker/min-max-disabled" title="Batas Waktu Operasional (minTime, maxTime, disabledTime)"}
Batasi waktu maupun rentang waktu (`mode="single"` atau `mode="range"`) menggunakan `minTime` (mis. `'09:00'`), `maxTime` (mis. `'17:00'`), serta predikat `disabledTime={(t) => t.hour === 12}` (mis. melewati jam istirahat siang).
:::

## Referensi API

::api{component="TimePicker"}

## Aksesibilitas & Keyboard

::keyboard{component="time-picker"}

::status{component="time-picker"}

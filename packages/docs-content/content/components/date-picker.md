---
title: DatePicker
family: Formulir & Input
apg: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
order: 6
---

# DatePicker (Pemilih Tanggal & Kalender)

Komponen `DatePicker` menyediakan pemilih tanggal interaktif dengan pop-over kalender WAI-ARIA (`role="dialog"` + `role="grid"`), mendukung 4 mode pemilihan (`single`, `range` dua panel, `month`, `year`), input teks bahasa alami dwibahasa Indonesia/Inggris (`editable` via `parseDateInput`), pendamping pemilihan waktu (`showTime` / `TimePicker`), serta pemformatan dinamis melalui callback `hint` dan `displayValue` (`(date: DatePickerFormatArg) => string`).

## Contoh

:::scenario{id="date-picker/basic" title="Pemakaian Dasar (Mode Single)"}
Klik tombol pemicu untuk membuka kalender bulanan (`mode="single"`), pilih tanggal atau navigasikan sel kalender menggunakan tombol panah keyboard (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`, `Home`/`End`, `PageUp`/`PageDown`), dan tekan `Escape` untuk menutup pop-over serta mengembalikan fokus ke pemicu.
:::

:::scenario{id="date-picker/range" title="Rentang Tanggal (Mode Range)"}
Gunakan `mode="range"` untuk merender dua bulan berdampingan. Klik tanggal pertama sebagai awal rentang (`startDate`), arahkan kursor untuk melihat pratinjau sorotan rentang (`isInRange`), lalu klik tanggal kedua sebagai akhir rentang (`endDate`). Jika tanggal kedua lebih awal dari tanggal pertama, `DatePicker` otomatis menukar urutan rentang secara kronologis.
:::

:::scenario{id="date-picker/month-year" title="Pemilih Bulan & Tahun (Mode Month & Year)"}
Gunakan `mode="month"` untuk memilih periode bulan (`YYYY-MM`) dari kisi 12 bulan (`Jan`..`Dec`), atau `mode="year"` untuk memilih tahun (`YYYY`) dari kisi $3 \times 3$ dengan batas `minYear`, `maxYear`, dan judul kisi `yearGridTitle`.
:::

:::scenario{id="date-picker/natural-language" title="Editable & Natural-Language Parser (ID / EN)"}
Aktifkan `editable={true}` agar pengguna dapat mengetik ekspresi bahasa alami dalam **Bahasa Indonesia maupun Bahasa Inggris** (`"hari ini"`, `"besok"`, `"kemarin"`, `"3 hari lagi"`, `"2 minggu lagi"`, `"hari jumat"`, `"next monday"`, `"17 Agustus 2026"`, `"2026-08-17"`) yang langsung diterjemahkan oleh `parseDateInput` menjadi tanggal kalender ISO. Prop `today` dapat diberikan sebagai tanggal referensi deterministik.
:::

:::scenario{id="date-picker/custom-format-time" title="Pendamping Waktu (showTime) & Callback Format Kustom"}
Prop `displayValue` dan `hint` menerima fungsi `(date: DatePickerFormatArg) => string` di mana `date` adalah instance `Date` native yang diperkaya dengan `{ year, month, day, iso, formatted, time, startDate, endDate, range, mode, hasValue }`. Padukan dengan toggle `showTime` dan komponen `TimePicker` untuk alur penjadwalan tanggal beserta jam pengiriman.
:::

:::scenario{id="date-picker/min-max-disabled" title="Batas Tanggal & Waktu (minDate, maxDate, disabledDate, minTime, maxTime)"}
Batasi tanggal maupun rentang tanggal (`mode="single"` atau `mode="range"`) yang boleh dipilih menggunakan `minDate` (mis. `minDate="today"` / `"hari ini"` agar hanya bisa memilih tanggal sekarang dan seterusnya), `maxDate` (mis. `maxDate="today"` agar hanya bisa memilih tanggal sekarang dan sebelumnya saja), serta predikat `disabledDate={(d) => d.weekday === 0 || d.weekday === 6}` untuk melewati akhir pekan. Pada `TimePicker`, gunakan `minTime`, `maxTime`, dan `disabledTime` untuk membatasi jam/menit di luar jam operasional.
:::

## Referensi API

::api{component="DatePicker"}

## Aksesibilitas & Keyboard

::keyboard{component="date-picker"}

::status{component="date-picker"}

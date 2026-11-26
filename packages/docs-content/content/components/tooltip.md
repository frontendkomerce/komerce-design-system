---
title: Tooltip
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
order: 3
---

# Tooltip (Keterangan Singkat)

Komponen `Tooltip` menampilkan label penjelasan singkat maupun konten kustom (`role="tooltip"`) yang otomatis mengikuti posisi pemicu saat halaman/container di-*scroll* (`autoUpdate`) dan berpindah sisi secara adaptif (`top`, `bottom`, `left`, `right`) mengikuti ruang kosong di *viewport*.

## 1. Pemakaian Dasar (`tooltip/basic`)

Arahkan kursor atau fokuskan tombol pemicu untuk menampilkan keterangan singkat. Untuk pemicu non-interaktif (seperti ikon informasi `<span>`/`<i>`), tambahkan `focusable={true}` agar tetap dapat diakses lewat keyboard.

::scenario{id="tooltip/basic" title="Pemakaian Dasar"}

## 2. Posisi Penempatan (`tooltip/positions`)

Atur prop `position` (`top`, `bottom`, `left`, `right`) sebagai preferensi awal. Bila ruang di sisi pilihan tidak cukup, Tooltip otomatis membalik ke sisi dengan ruang kosong terbesar.

::scenario{id="tooltip/positions" title="Posisi Penempatan"}

## 3. Persisten Saat Scroll & Adaptif Ruang Kosong (`tooltip/scroll-adaptive`)

Scroll container di bawah saat Tooltip sedang terbuka (via fokus atau klik): posisi Tooltip tetap menempel pada pemicu tanpa lag, otomatis flip ke sisi lain saat mendekati tepi, dan bersembunyi saat pemicu keluar dari area container.

::scenario{id="tooltip/scroll-adaptive" title="Persisten Saat Scroll & Adaptif"}

## 4. Mode Klik & Tutup Saat Klik Luar (`tooltip/click`)

Gunakan `trigger="click"` untuk menampilkan Tooltip lewat klik tombol. Klik ulang pemicu, tekan `Escape`, atau klik di luar area Tooltip untuk menutupnya.

::scenario{id="tooltip/click" title="Mode Klik & Click-Outside"}

## 5. Terhubung ke Chart & Konten Kustom (`tooltip/chart-bound`)

Gunakan `createTooltipController` (`bindChart()` + `bindTooltip()`) untuk menghubungkan Tooltip dengan data titik/kolom aktif pada `ChartLine` (seperti grafik multi-series dashboard Komtim). Chart mengontrol kapan & di anchor mana Tooltip tampil, sementara Anda bebas merender UI kustom melalui prop `content` (React) atau slot `#content` / `slot="content"` (Vue, Svelte, Angular).

::scenario{id="tooltip/chart-bound" title="Chart-Bound Tooltip & Konten Kustom"}

## Referensi API

::api{component="Tooltip"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="tooltip"}

## Status Verifikasi E2E

::status{component="tooltip"}

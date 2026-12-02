---
title: InputDropdown
family: Formulir & Input
apg: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
order: 3
---

# InputDropdown

Komponen `InputDropdown` bersama `InputDropdownItem` menyediakan menu pilihan pop-over dengan navigasi keyboard (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`), pencarian opsi (`showSearch`), `prefix`/`suffix`, serta kompatibilitas penuh dengan `form.bindField()`.

## Contoh

:::scenario{id="input-dropdown/basic" title="Pemakaian Dasar"}
Buka dropdown lalu pilih kurir pengiriman menggunakan klik atau keyboard.
:::

:::scenario{id="input-dropdown/search-affix" title="Pencarian, Prefix & State"}
Aktifkan `showSearch={true}` dengan `onSearchChange` untuk menyaring daftar opsi secara langsung, tambahkan `prefix` di dalam pemicu dropdown, serta lihat tampilan state `error` dan `disabled`.
:::

## Mode Multi-Select & `maxSelected`

Aktifkan `multiple={true}` bersama `values`, `onValuesChange`, dan `displayValues` untuk merender chip pilihan di trigger dengan tombol hapus (`×`), serta `multiple={true}` pada `InputDropdownItem` untuk menampilkan indikator checkbox. Secara bawaan trigger tetap satu baris (`36px`) dan jumlah chip yang tampil menyesuaikan lebar trigger secara dinamis (`ResizeObserver`) dengan badge `+N` untuk sisanya (hover/fokus untuk tooltip, klik `+N` atau buka popup untuk melihat semua chip terpilih; isi `maxVisibleChips={N}` untuk batas tetap, atau `0`/`Infinity` untuk wrap semua chip). Gunakan `maxSelected` dan `maxSelectedHint` untuk membatasi jumlah pilihan maksimal; opsi yang belum terpilih otomatis dinonaktifkan saat batas tercapai sementara opsi terpilih tetap dapat di-uncheck.

:::scenario{id="input-dropdown/multi-select" title="Mode Multi-Select & maxSelected"}
Pilih beberapa kurir sekaligus (maksimal 3) dengan tampilan chip satu baris, tooltip/popup detail pilihan, dan pencarian opsi.
:::

## Referensi API

::api{component="InputDropdown"}

::api{component="InputDropdownItem"}

## Aksesibilitas & Keyboard

Saat `showSearch={false}`, trigger dropdown memakai `role="combobox"` dan otomatis menerima `aria-label` dari `label` (atau `displayText` / `placeholder`) agar memenuhi aturan aksesibilitas nama kontrol. Untuk integrasi form dengan timing validasi kondisional (`'onTouched'`, `'onChange'`, `'onBlur'`, `'onSubmit'`), lihat [`Form`](/components/form) dan [Headless Form Guide](/guides/headless-form).

::keyboard{component="input-dropdown"}

::status{component="input-dropdown"}

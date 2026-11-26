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

## Referensi API

::api{component="InputDropdown"}

## Aksesibilitas & Keyboard

::keyboard{component="input-dropdown"}

::status{component="input-dropdown"}

---
title: InputText
family: Formulir & Input
apg:
order: 1
---

# InputText

Komponen `InputText` menyediakan kolom input teks satu baris lengkap dengan label, **prefix/suffix** (`inline` maupun `addon` ber-border), ikon kiri/kanan, petunjuk (`hint`), pesan validasi (`errorMessage`), spinner async (`validating`), penghitung karakter (`showCharacterCount`), serta integrasi *plug-and-play* dengan `form.bindField()` (mendukung timing validasi `validationMode`: `'onTouched'` default, `'onChange'`, `'onBlur'`, `'onSubmit'` — lihat [`Form`](/components/form)).

## Contoh

:::scenario{id="input-text/basic" title="Pemakaian Dasar"}
Ketik teks di dalam kolom untuk melihat sinkronisasi nilai melalui callback `onValueChange`.
:::

:::scenario{id="input-text/affix" title="Prefix, Suffix & Addon"}
Gunakan prop `prefix` dan `suffix` (atau named slot `#prefix` / `#suffix` pada Vue, `slot="prefix"` / `slot="suffix"` pada Svelte & Angular) untuk menampilkan teks, unit (`Rp`, `+62`, `kg`), maupun ikon di sisi kiri/kanan input. Set `affixVariant="addon"` untuk blok terpisah berlatar muted dengan garis pemisah seperti `https://` dan `.komerce.id`.
:::

:::scenario{id="input-text/states" title="Ikon, Penghitung Karakter & State"}
Demonstrasi `showLeftIcon`, `showCharacterCount` dengan `maxLength`, state `error` + `errorMessage`, indikator `validating` (spinner loading async), `readOnly`, dan `disabled`.
:::

## Referensi API

::api{component="InputText"}

## Aksesibilitas & Keyboard

::keyboard{component="input-text"}

::status{component="input-text"}

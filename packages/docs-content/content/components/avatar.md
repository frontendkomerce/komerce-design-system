---
title: Avatar
family: Tampilan Data
apg:
order: 2
---

# Avatar (Foto & Inisial Pengguna)

Komponen `Avatar` menampilkan identitas visual pengguna berupa gambar (`image`), inisial (`initials`), atau ikon (`icon`) dengan indikator status opsional.

## 1. Tipe & Status (`avatar/basic`)

Gunakan `type` (`initials`, `icon`, `image`) dan `status` (`online`, `away`, `busy`, `offline`) beserta `alt` untuk nama aksesibel.

::scenario{id="avatar/basic" title="Tipe & Status"}

## 2. Ukuran (`avatar/sizes`)

`Avatar` mendukung lima ukuran: `mini`, `small`, `regular`, `large`, dan `x-large`.

::scenario{id="avatar/sizes" title="Variasi Ukuran"}

## Referensi API

::api{component="Avatar"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="avatar"}

## Status Verifikasi E2E

::status{component="avatar"}

---
title: Form
family: Formulir & Input
apg: https://www.w3.org/WAI/ARIA/apg/patterns/
order: 0
---

# Form & Headless Form Controller (`createFormController` / `useForm`)

Komerce Design System menyediakan **Headless Form Controller** (`createFormController`) beserta reactive hooks (`useForm` & `useFormField` untuk React, Vue 3, dan Vue 2) yang bekerja *plug-and-play* dengan seluruh **14 komponen formulir & input** di 5 framework tanpa dependency pihak ketiga.

- **Isolasi Re-render Per-Field**: `useFormField` / `subscribeField` hanya memperbarui field yang berubah (0 re-render pada field lain).
- **Punish Late, Reward Early**: error muncul saat `blur` atau `submit`, lalu langsung hilang seketika saat input diperbaiki.
- **Validasi Async Anti-Race-Condition**: sync gate dijalankan lebih dulu, dilanjutkan `debounceMs`, `AbortSignal`, sequence guard, serta indikator spinner `validating={true}` otomatis.
- **Kompatibel Eksternal**: seluruh komponen `Input*` tetap mengekspos kontrak standar (`value`, `onValueChange`, `onChange`, `onBlur`, `error`, `errorMessage`, `validating`) sehingga bisa dipakai bersama React Hook Form, TanStack Form, VeeValidate, atau Angular Reactive Forms.

## 1. Validasi Dasar, Cross-Field & Reset (`form/basic`)

Ketik pada field lalu keluar (*blur*) untuk melihat pola **Punish Late, Reward Early**. Field **Konfirmasi Kata Sandi** memvalidasi lintas-field via `validate(value, values)`. Tombol **Reset** mengembalikan seluruh nilai, status `dirty`, `touched`, dan pesan error ke kondisi awal.

::scenario{id="form/basic" title="Validasi Dasar, Cross-Field & Reset"}

## 2. Validasi Async, Debounce, AbortSignal & Server Error (`form/async-validation`)

Ketik `admin` atau `komerce` di kolom **Username** untuk memicu `asyncValidate` dengan `debounceMs: 250`, spinner `validating`, dan pembatalan otomatis (`AbortSignal`) saat mengetik cepat. Gunakan `setFieldError` untuk menampilkan error dari response API server dan `clearFieldErrors` untuk membersihkannya.

::scenario{id="form/async-validation" title="Validasi Async, AbortSignal & Server Error"}

## 3. Matriks Lengkap 14 Komponen Form (`form/all-fields`)

Demonstrasi seluruh 14 komponen form dalam satu controller terpadu menggunakan `bindField`, `bindCheckboxField` (untuk `Checkbox` & `SwitchButton`), dan `bindRadioField` (untuk grup `RadioButton`).

::scenario{id="form/all-fields" title="Matriks Lengkap 14 Komponen Form"}

## 4. Isolasi Re-render Per-Field (`form/field-isolation`)

Ketik di kolom **Nama Toko** dan perhatikan bahwa counter pembaruan **Kota** tetap `0` berkat langganan per-field (`useFormField` / `subscribeField`).

::scenario{id="form/field-isolation" title="Isolasi Re-render Per-Field"}

## Referensi API `createFormController` & `useForm`

| Method / Opsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `createFormController` | `(options: { initialValues: T; rules?: Record<keyof T, FormFieldRule> })` | Membuat instance form controller murni (SSR-safe, bebas framework). |
| `useForm` | `(optionsOrController) => { controller, values, bindField, bindCheckboxField, bindRadioField, handleSubmit, reset, ... }` | Hook/composable reaktif bawaan di `@komerce-design/{react,vue3,vue2}` dengan auto-cleanup `dispose()`. |
| `useFormField` | `(controller, name) => { state, bind, bindCheckbox, bindRadio, setValue, setError, onBlur, validate }` | Berlangganan 1 field saja agar perubahan tidak memicu re-render field lain. |
| `bindField` | `(name) => { name, value, error, errorMessage, validating, onValueChange, onBlur }` | Binding plug-and-play untuk `InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `DatePicker`, `TimePicker`, `Slider`, dan komponen file. |
| `bindCheckboxField` | `(name) => { name, checked, error, errorMessage, onCheckedChange, onBlur }` | Binding boolean untuk `Checkbox` dan `SwitchButton`. |
| `bindRadioField` | `(name, optionValue) => { name, value, checked, error, errorMessage, onValueChange, onChange, onBlur }` | Binding opsi tunggal untuk grup `RadioButton`. |
| `setValue` | `(name, value, opts?: { shouldValidate?: boolean }) => void` | Mengubah nilai field, memperbarui `dirty`, dan memvalidasi ulang bila error atau diminta. |
| `handleBlur` | `(name) => void` | Menandai `touched = true` dan menjalankan validasi field. |
| `validateField` | `(name, trigger?: 'change' \| 'blur' \| 'submit') => Promise<string>` | Menjalankan validasi sinkron & asinkron untuk 1 field. |
| `setFieldError` | `(name, message) => void` | Menyuntikkan pesan error secara manual (mis. error validasi dari API server) dan membatalkan request async aktif. |
| `clearFieldErrors` | `() => void` | Menghapus seluruh pesan error pada semua field tanpa mereset nilai input. |
| `handleSubmit` | `(onValid, onInvalid?) => Promise<boolean>` | Memvalidasi seluruh field secara paralel (`debounce = 0ms`), lalu memanggil `onValid(values)` atau `onInvalid(errors)`. |
| `reset` | `(nextInitialValues?: T) => void` | Membatalkan async aktif dan mengembalikan seluruh field ke `initialValues` (atau nilai baru). |
| `dispose` | `() => void` | Membersihkan timer debounce, `AbortController`, dan listener saat komponen unmount. |

> Panduan mendalam (termasuk integrasi React Hook Form, TanStack Form, VeeValidate, dan Angular Reactive Forms) tersedia di [Form Controller Guide](/guides/headless-form).

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="form"}

## Status Verifikasi E2E

::status{component="form"}

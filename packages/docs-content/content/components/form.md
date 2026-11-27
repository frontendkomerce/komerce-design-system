---
title: Form
family: Formulir & Input
apg: https://www.w3.org/WAI/ARIA/apg/patterns/
order: 0
---

# Form

`Form` memadukan seluruh **14 komponen formulir & input** (`InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `InputFileInput`, `InputFileDropZone`, `InputImageUploader`, `InputMultipleFileUpload`, `DatePicker`, `TimePicker`, `Checkbox`, `RadioButton`, `SwitchButton`, dan `Slider`) dengan **Headless Form Controller** (`useForm`, `useFormField`, dan `createFormController`) di 5 framework tanpa dependency pihak ketiga.

## Pilih Pendekatan

| Level | Pendekatan | Simbol Utama | Kapan Digunakan |
| :--- | :--- | :--- | :--- |
| **Level 1 — Komponen Terkontrol / Library Eksternal** | Komponen `<Input*>` + state lokal atau React Hook Form / VeeValidate / Angular Reactive Forms | `value`, `onValueChange`, `onChange`, `onBlur`, `error`, `errorMessage`, `validating` | Form sederhana 1–2 field, atau proyek eksisting yang sudah memakai React Hook Form, TanStack Form, VeeValidate, atau Angular `FormGroup`. |
| **Level 2 — Headless Form Controller + Binders** | `useForm` (React, Vue 3, Vue 2) / `createFormController` (Svelte, Angular) + `bind*()` | `bindField`, `bindCheckboxField`, `bindRadioField`, `handleSubmit`, `setFieldError`, `clearFieldErrors`, `reset` | Form bisnis lintas framework dengan validasi *Punish Late, Reward Early*, validasi lintas-field (`validate`), validasi async dengan `AbortSignal` + spinner `validating`, dan server-side error injection. |
| **Level 3 — Isolasi Per-Field & Primitif Murni** | `useFormField` / `subscribeField` + helper `core-form` & `core-file` | `useFormField`, `subscribeField`, `computeOtpDigits`, `getDropdownOptions`, `extractFilesFromEvent` | Form besar (20+ field) yang membutuhkan 0 re-render pada field tetangga, atau membangun komponen input kustom di atas primitif OTP/Dropdown/File. |

- **`useForm(options)` vs `createFormController(options)`**:
  - Gunakan **`useForm(options)`** langsung di dalam komponen **React**, **Vue 3**, dan **Vue 2** agar state form reaktif dan `dispose()` berjalan otomatis (di Vue 2 panggil `this.form.dispose()` di `beforeDestroy()`).
  - Gunakan **`createFormController(options)`** secara langsung di **Svelte 5** dan **Angular 14** (bersama `subscribe()` / `subscribeField()` dan `dispose()` saat unmount), atau di React/Vue 3 saat ingin berlangganan per-field via `useFormField(controller, name)`.

## Mulai Cepat

Salin pola Level 2 berikut untuk membuat form dengan validasi sinkron, cross-field, dan checkbox persetujuan:

```tsx
import React from 'react';
import { Button, Checkbox, InputText, useForm } from '@komerce-design/react';

export function QuickRegisterForm() {
  const form = useForm({
    initialValues: { fullName: '', email: '', agree: false },
    rules: {
      fullName: { required: 'Nama lengkap wajib diisi.', minLength: { value: 3, message: 'Minimal 3 karakter.' } },
      email: { required: 'Email wajib diisi.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' } },
      agree: { required: 'Wajib menyetujui syarat & ketentuan.' },
    },
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await form.handleSubmit((values) => console.log('Valid:', values));
  };

  return (
    <form onSubmit={onSubmit} className="kd:flex kd:max-w-md kd:flex-col kd:gap-3" noValidate>
      <InputText label="Nama Lengkap" placeholder="Budi Santoso" {...form.bindField('fullName')} />
      <InputText type="email" label="Email Kerja" placeholder="budi@komerce.id" showHint={false} {...form.bindField('email')} />
      <Checkbox {...form.bindCheckboxField('agree')}>Saya menyetujui syarat &amp; ketentuan</Checkbox>
      <Button variant="primary" type="submit">Daftar Akun</Button>
    </form>
  );
}
```

## Contoh

:::scenario{id="form/basic" title="Validasi Dasar, Cross-Field & Reset"}
Ketik pada field lalu keluar (*blur*) untuk melihat pola **Punish Late, Reward Early**: error baru tampil saat `blur` atau `submit`, lalu langsung hilang seketika saat nilai diperbaiki. Field **Konfirmasi Kata Sandi** memvalidasi lintas-field via `validate(value, values)`. Tombol **Reset** mengembalikan seluruh nilai, `dirty`, `touched`, dan pesan error ke kondisi awal.
:::

:::scenario{id="form/async-validation" title="Validasi Async, AbortSignal & Server Error"}
Ketik `admin` atau `komerce` di kolom **Username** untuk memicu `asyncValidate` dengan `debounceMs: 200`, spinner `validating`, dan pembatalan otomatis (`AbortSignal`) saat mengetik cepat. Gunakan `setFieldError` untuk menampilkan error dari response API server dan `clearFieldErrors` untuk membersihkannya.
:::

:::scenario{id="form/all-fields" title="Matriks Lengkap 14 Komponen Form"}
Demonstrasi seluruh 14 komponen form dalam satu controller terpadu menggunakan `bindField` (teks, dropdown, tanggal, waktu, OTP, slider, file upload), `bindCheckboxField` (`Checkbox` & `SwitchButton`), dan `bindRadioField` (grup `RadioButton`).
:::

:::scenario{id="form/field-isolation" title="Isolasi Re-render Per-Field"}
Ketik di kolom **Nama Toko** dan perhatikan bahwa counter pembaruan **Kota Asal** tetap `0` berkat langganan per-field (`useFormField` / `subscribeField`).
:::

## Pola Umum

### Punish Late, Reward Early
- **Punish Late (`onBlur` / `handleSubmit`)**: Field yang belum pernah disentuh (`touched: false`) tidak menampilkan error saat user baru mulai mengetik.
- **Reward Early (`setValue` saat `error: true`)**: Begitu field berstatus error, setiap perubahan input berikutnya langsung memvalidasi ulang sehingga pesan error hilang seketika begitu input valid.

### Validasi Async & Server Error
- **Sync Gate Dulu**: `asyncValidate` tidak akan dipanggil sebelum seluruh aturan sinkron (`required`, `minLength`, `maxLength`, `pattern`, `validate`) lolos dan nilai tidak kosong.
- **Submit Melewati Debounce (`0ms`)**: Saat `handleSubmit()` dipanggil, `debounceMs` dilewati agar validasi akhir tidak tertunda.
- **Server-Side Error**: Setelah `fetch` submit mengembalikan error validasi dari backend, panggil `form.setFieldError('email', 'Email sudah terdaftar.')` untuk menampilkannya langsung di bawah field terkait.

### Integrasi Library Eksternal
Seluruh komponen `Input*` tetap *presentational* dan kompatibel dengan **React Hook Form** (`<Controller>`), **VeeValidate** (`useField`), dan **Angular Reactive Forms** (`FormGroup`). Lihat contoh lengkap 5 framework di [Form Controller Guide](/guides/headless-form).

## Referensi API Controller

### Opsi Konfigurasi (`FormControllerOptions<T>`)

| Opsi | Tipe | Default | Deskripsi |
| :--- | :--- | :--- | :--- |
| `initialValues` | `T extends Record<string, any>` | — | Nilai awal untuk seluruh field di dalam form (dipulihkan saat `reset()`). |
| `rules` | `{ [K in keyof T]?: FormFieldRule<T[K], T> }` | `{}` | Peta aturan validasi sinkron (`required`, `minLength`, `maxLength`, `pattern`, `validate`) dan asinkron (`asyncValidate`, `debounceMs`) per field. |

### Binder & Metode Controller (`form.*`)

| Metode | Signature | Deskripsi |
| :--- | :--- | :--- |
| `bindField` | `(name) => { name, value, error, errorMessage, validating, onValueChange, onBlur }` | Binding plug-and-play untuk `InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `DatePicker`, `TimePicker`, `Slider`, dan komponen file. |
| `bindCheckboxField` | `(name) => { name, checked, error, errorMessage, onCheckedChange, onBlur }` | Binding boolean untuk `Checkbox` dan `SwitchButton` (memvalidasi langsung saat di-toggle). |
| `bindRadioField` | `(name, optionValue) => { name, value, checked, error, errorMessage, onValueChange, onChange, onBlur }` | Binding opsi tunggal untuk grup `RadioButton`. |
| `useFormField` | `(controller, name) => { state, bind, bindCheckbox, bindRadio, setValue, setError, onBlur, validate }` | Hook/composable per-field (React, Vue 3, Vue 2) untuk isolasi re-render. |
| `getFieldState` | `(name) => FormFieldState<T[K]>` | Membaca snapshot `{ value, errorMessage, error, validating, touched, dirty }` satu field. |
| `getValues` | `() => T` | Mengembalikan seluruh nilai field saat ini. |
| `setValue` | `(name, value, opts?: { shouldValidate?: boolean }) => void` | Mengubah nilai field, memperbarui `dirty`, dan memvalidasi ulang bila error atau diminta. |
| `handleBlur` | `(name) => void` | Menandai `touched = true` dan memicu validasi field. |
| `validateField` | `(name, trigger?: 'change' \| 'blur' \| 'submit') => Promise<string>` | Menjalankan validasi sinkron & asinkron untuk 1 field. |
| `setFieldError` | `(name, message: string) => void` | Menyuntikkan pesan error manual (mis. error dari API server) dan membatalkan request async aktif. |
| `clearFieldErrors` | `() => void` | Menghapus seluruh pesan error pada semua field tanpa mengubah nilai input. |
| `handleSubmit` | `(onValid, onInvalid?) => Promise<boolean>` | Memvalidasi seluruh field paralel (`debounce = 0ms`) lalu memanggil `onValid(values)` atau `onInvalid(errors)`. |
| `reset` | `(nextInitialValues?: T) => void` | Membatalkan async aktif dan mengembalikan seluruh field ke `initialValues` (atau nilai baru). |
| `dispose` | `() => void` | Membersihkan timer debounce, `AbortController`, dan listener saat komponen unmount. |

## Aksesibilitas & Keyboard

- Seluruh komponen input menghubungkan `<label for={id}>`, `aria-invalid={hasError}`, `aria-busy={validating}`, dan `aria-describedby="${id}-hint"` secara otomatis sehingga pembaca layar langsung mengumumkan pesan error saat validasi gagal.
- Gunakan `type="submit"` pada `<Button>` agar penekanan tombol `Enter` di dalam kolom input memicu `handleSubmit` secara alami.
- Komponen pilihan non-native (`DatePicker`, `TimePicker`, `InputDropdown`, `Checkbox`, `SwitchButton`, `InputOTP`) menyertakan `<input type="hidden" name>` saat prop `name` diberikan agar tetap kompatibel dengan form HTML native.

::keyboard{component="form"}

::status{component="form"}

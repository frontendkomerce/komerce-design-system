---
title: Form
family: Formulir & Input
apg: https://www.w3.org/WAI/ARIA/apg/patterns/
order: 0
---

# Form

`Form` memadukan seluruh **14 komponen formulir & input** (`InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `InputFileInput`, `InputFileDropZone`, `InputImageUploader`, `InputMultipleFileUpload`, `DatePicker`, `TimePicker`, `Checkbox`, `RadioButton`, `SwitchButton`, dan `Slider`) dengan **Headless Form Controller** (`useForm`, `useFormField`, `createFormController`, `fromRules`) di 5 framework tanpa dependency pihak ketiga.

> **Detail Teknis & Arsitektur Internal**: Untuk penjelasan mendalam mengenai 3 primitive ortogonal, `FieldPath<T>`, mekanisme `AbortSignal` & sequence guard, serta referensi API lengkap, lihat [Headless Form Technical Guide](/guides/headless-form).

## Pilih Pendekatan

| Level | Pendekatan | Simbol Utama | Kapan Digunakan |
| :--- | :--- | :--- | :--- |
| **Level 1 — Komponen Terkontrol / Library Eksternal** | Komponen `<Input*>` + state lokal atau React Hook Form / VeeValidate / Angular Reactive Forms | `value`, `onValueChange`, `onChange`, `onBlur`, `error`, `errorMessage`, `validating` | Form sederhana 1–2 field, atau proyek eksisting yang sudah memakai React Hook Form, TanStack Form, VeeValidate, atau Angular `FormGroup`. |
| **Level 2 — Headless Form Controller + `bindField`** | `useForm` (React, Vue 3, Vue 2) / `createFormController` (Svelte, Angular) + `bindField` | `bindField`, `fromRules`, `validate`, `setErrors`, `handleSubmit`, `getFormState`, `reset` | Form bisnis lintas framework: multi-component, multi-step/multi-page, nested/dynamic, validasi via API, dan anti double-submit. |
| **Level 3 — Isolasi Per-Field & Primitif Murni** | `useFormField` / `subscribeField` + helper `core-form` & `core-file` | `useFormField`, `subscribeField`, `computeOtpDigits`, `getDropdownOptions`, `extractFilesFromEvent` | Form besar (20+ field) yang membutuhkan 0 re-render pada field tetangga, atau membangun input kustom. |

## Mulai Cepat

Gunakan `useForm` (React, Vue 3, Vue 2) atau `createFormController` (Svelte, Angular) bersama satu binder seragam `bindField`:

```tsx
import React from 'react';
import { Button, Checkbox, InputText, useForm } from '@km-design-system/react';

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
    await form.handleSubmit(async (values) => {
      await fetch('/api/register', { method: 'POST', body: JSON.stringify(values) });
    });
  };

  return (
    <form onSubmit={onSubmit} className="kd:flex kd:max-w-md kd:flex-col kd:gap-3" noValidate>
      <InputText label="Nama Lengkap" placeholder="Budi Santoso" {...form.bindField('fullName')} />
      <InputText type="email" label="Email Kerja" placeholder="budi@komerce.id" showHint={false} {...form.bindField('email')} />
      <Checkbox {...form.bindField('agree', { type: 'checkbox' })}>Saya menyetujui syarat &amp; ketentuan</Checkbox>
      <Button variant="primary" type="submit" disabled={form.formState.submitting}>
        {form.formState.submitting ? 'Memproses...' : 'Daftar Akun'}
      </Button>
    </form>
  );
}
```

## Contoh Interaktif

:::scenario{id="form/basic" title="Validasi Dasar, Cross-Field & Reset"}
Ketik pada field lalu keluar (*blur*) untuk melihat pola **Punish Late, Reward Early**: error baru tampil saat `blur` atau `submit`, lalu langsung hilang seketika saat nilai diperbaiki. Field **Konfirmasi Kata Sandi** memvalidasi lintas-field via `validate(value, values)`. Tombol **Reset** mengembalikan seluruh nilai, `dirty`, `touched`, dan pesan error ke kondisi awal.
:::

:::scenario{id="form/async-validation" title="Validasi Async, AbortSignal & Server Error"}
Ketik `admin` atau `komerce` di kolom **Username** untuk memicu `asyncValidate` dengan `debounceMs: 200`, spinner `validating`, dan pembatalan otomatis (`AbortSignal`) saat mengetik cepat. Gunakan `setErrors({ coupon: '...' }, { merge: true })` untuk menyuntikkan error dari response API server dan `setErrors({})` untuk membersihkannya.
:::

:::scenario{id="form/all-fields" title="Matriks Lengkap 14 Komponen Form"}
Demonstrasi seluruh 14 komponen form dalam satu controller terpadu menggunakan `bindField(name)` (teks, dropdown, tanggal, waktu, OTP, slider, file upload), `bindField(name, { type: 'checkbox' })` (`Checkbox` & `SwitchButton`), dan `bindField(name, { type: 'radio', value })` (`RadioButton`).
:::

:::scenario{id="form/field-isolation" title="Isolasi Re-render Per-Field"}
Ketik di kolom **Nama Toko** dan perhatikan bahwa counter pembaruan **Kota Asal** tetap `0` berkat langganan per-field (`useFormField` / `subscribeField`).
:::

## Implementasi Kasus Bisnis di Project

### 1. Multi-Component (Berbagi 1 Controller Antar Sub-Komponen)

Buat 1 `controller` di induk lalu distribusikan lewat Context/DI framework. Tiap sub-komponen berlangganan hanya ke field miliknya (`useFormField` / `subscribeField`) sehingga perubahan di satu bagian tidak me-re-render bagian lain.

| Framework | Distribusi Controller | Konsumsi di Child |
| :--- | :--- | :--- |
| **React** | `createContext<FormController<T>>` + `<Provider value={form.controller}>` | `useFormField(ctrl, 'shipping.city')` atau `useForm(ctrl)` |
| **Vue 3 / Vue 2** | `provide(FORM_KEY, form.controller)` | `inject(FORM_KEY)` + `useFormField(ctrl, 'shipping.city')` |
| **Svelte** | `setContext(FORM_KEY, controller)` | `getContext(FORM_KEY)` + `controller.subscribeField(...)` |
| **Angular** | `@Injectable()` service di `providers: [...]` parent | Inject service + `[kdBindField]` / `subscribeField` |

```tsx
const CheckoutFormCtx = React.createContext<FormController<CheckoutForm> | null>(null);

function CheckoutPage() {
  const form = useForm<CheckoutForm>({ initialValues, validate });
  return (
    <CheckoutFormCtx.Provider value={form.controller}>
      <form onSubmit={(e) => { e.preventDefault(); void form.handleSubmit(onCheckout); }} noValidate>
        <AddressSection />
        <PaymentSection />
      </form>
    </CheckoutFormCtx.Provider>
  );
}

function AddressSection() {
  const ctrl = React.useContext(CheckoutFormCtx)!;
  const city = useFormField(ctrl, 'shipping.city'); // 0 re-render saat PaymentSection berubah
  return <InputText label="Kota Tujuan" {...city.bind} />;
}
```

### 2. Multi-Page & Multi-Step Wizard (`validate(STEPS[i])`)

Simpan instance `createFormController(...)` di luar komponen halaman (layout route, store Pinia/Zustand, atau Angular route service). Karena `useForm(sharedController)` berjalan dalam mode non-owned (`owned = false`), pindah dari `/step-1` ke `/step-2` **tidak** memanggil `dispose()` — seluruh nilai dan error tetap utuh.

```ts
import { createFormController, fromRules, type FieldPath } from '@km-design-system/react';

type OnboardingForm = {
  name: string;
  email: string;
  type: 'personal' | 'company';
  npwp: string;
  shipping: { city: string; zip: number };
  agree: boolean;
};

// Fully type-safe di TS: typo nama field langsung error saat compile
const STEPS = [
  ['name', 'email', 'type'],
  ['npwp', 'shipping.city', 'shipping.zip'],
  ['agree'],
] as const satisfies readonly (readonly FieldPath<OnboardingForm>[])[];

export const onboardingForm = createFormController<OnboardingForm>({
  initialValues: {
    name: '', email: '', type: 'personal', npwp: '',
    shipping: { city: '', zip: 0 }, agree: false,
  },
  validate: [
    fromRules({
      name: { required: 'Nama wajib diisi.' },
      email: { required: 'Email wajib diisi.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email tidak valid.' } },
      'shipping.city': { required: 'Kota wajib diisi.' },
      agree: { required: 'Wajib menyetujui ketentuan.' },
    }),
    // Conditional rule tanpa API khusus
    (v) => (v.type === 'company' && !v.npwp.trim() ? { npwp: 'NPWP wajib untuk akun perusahaan.' } : {}),
  ],
});

// A. Tombol "Lanjut": validasi step saat ini saja
export async function nextStep(currentStep: number, goToStep: (n: number) => void) {
  const { valid } = await onboardingForm.validate(STEPS[currentStep]);
  if (valid) goToStep(currentStep + 1);
}

// B. Klik Stepper header: validasi semua step sebelum target, lalu lompat ke step pertama yang error
export async function jumpToStep(currentStep: number, targetStep: number, goToStep: (n: number) => void) {
  if (targetStep <= currentStep) return goToStep(targetStep);
  const { valid, errors } = await onboardingForm.validate(STEPS.slice(0, targetStep).flat());
  if (valid) return goToStep(targetStep);
  const firstErrorStep = STEPS.findIndex((paths) => paths.some((p) => Boolean(errors[p])));
  if (firstErrorStep !== -1) goToStep(firstErrorStep);
}
```

> **Survive Browser Refresh (Opsional)**: Gunakan `onboardingForm.subscribe(() => sessionStorage.setItem('draft', JSON.stringify(onboardingForm.getValues())))` (kecualikan field sensitif seperti password/file) lalu muat kembali sebagai `initialValues`. Panggil `onboardingForm.reset()` saat flow selesai.

### 3. Nested Object, Dynamic Array & Composable Schema (Zod / Valibot)

Gunakan **stable row ID** (`items.${row.id}.name`, bukan index array) untuk daftar baris dinamis agar state `error` & `dirty` tidak bergeser saat baris dihapus. Saat `form.setValue('items', nextItems)` menghapus baris, state anak yang terhapus dibersihkan otomatis.

```ts
type OrderItem = { id: string; name: string; qty: number };
type OrderForm = {
  shipping: { city: string };
  items: OrderItem[];
};

const orderForm = createFormController<OrderForm>({
  initialValues: {
    shipping: { city: 'Bandung' },
    items: [{ id: 'row-1', name: '', qty: 1 }],
  },
  validate: [
    fromRules({ 'shipping.city': { required: 'Kota tujuan wajib diisi.' } }),
    (v) => {
      const errors: Record<string, string> = {};
      if (v.items.length === 0) errors[''] = 'Minimal harus ada 1 item pesanan.';
      for (const item of v.items) {
        if (!item.name.trim()) errors[`items.${item.id}.name`] = 'Nama item wajib diisi.';
        if (item.qty < 1) errors[`items.${item.id}.qty`] = 'Jumlah minimal 1.';
      }
      return errors;
    },
  ],
});

// Validasi hanya grup baris dinamis (predicate filter)
await orderForm.validate((path) => path.startsWith('items.'));

// Integrasi Zod / Valibot (adapter 5 baris)
// validate: (values) => {
//   const res = orderSchema.safeParse(values);
//   if (res.success) return {};
//   return Object.fromEntries(res.error.issues.map((i) => [i.path.join('.'), i.message]));
// }
```

### 4. Validasi Lewat API (End-to-End: 3 Pola Produksi)

Dalam aplikasi nyata, validasi API biasanya hadir di 3 titik — semuanya didukung langsung oleh `createFormController`:

1. **Cek Real-Time Per-Field (`rules[path].asyncValidate`)**: cocok untuk cek ketersediaan username, email, atau kode kupon saat user mengetik (`debounceMs`, `AbortSignal`, spinner `validating`).
2. **Validasi Lintas-Field / Bisnis via API (`options.validate` async)**: cocok untuk cek kombinasi data (mis. ongkir + kuota promo + alamat) sebelum lanjut step atau submit, lengkap dengan `signal: AbortSignal`.
3. **Submit + Injeksi Error HTTP 422 (`handleSubmit` + `setErrors`)**: cegah klik ganda dengan `formState.submitting`, lalu suntikkan seluruh error field & error global (`''`) dari response backend dalam 1 panggilan `setErrors`.

```tsx
const form = useForm({
  initialValues: { username: '', coupon: '', city: '' },
  rules: {
    // Pola 1: Cek ketersediaan real-time per-field (Sync Gate + Debounce + AbortSignal)
    username: {
      required: 'Username wajib diisi.',
      minLength: { value: 3, message: 'Minimal 3 karakter.' },
      debounceMs: 300,
      asyncValidate: async (val, signal) => {
        const res = await fetch(`/api/check-username?u=${encodeURIComponent(val)}`, { signal });
        const data = await res.json();
        return data.taken ? 'Username sudah digunakan.' : null;
      },
    },
  },
  // Pola 2: Validasi form-level async via API (kombinasi kupon + kota tujuan)
  validateDebounceMs: 350,
  validate: async (values, { signal }) => {
    if (!values.coupon || !values.city) return {};
    const res = await fetch('/api/validate-promo', {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coupon: values.coupon, city: values.city }),
    });
    if (!res.ok) return { coupon: 'Kupon tidak berlaku untuk kota tujuan ini.' };
    return {};
  },
});

// Pola 3: Submit dengan anti double-submit + batch HTTP 422 error injection
const onSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  await form.handleSubmit(async (values) => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    if (res.status === 422) {
      // Misal response: { message: 'Periksa kembali input Anda.', errors: { username: 'Sudah dipakai', coupon: 'Kuota habis' } }
      const body = await res.json();
      form.setErrors({ '': body.message, ...body.errors });
    }
  });
};
```

> **Tip Cascading Field (Provinsi → Kota)**: Berlangganan ke field induk lewat `form.subscribeField('province', () => { form.setValue('city', ''); fetchCities(); })` agar pilihan anak otomatis di-reset setiap induk berubah.

### 5. Field Tersembunyi (Data Backend Tanpa Input User)

Untuk data yang dibutuhkan backend tetapi tidak diketik langsung oleh user (`id` saat edit, `merchantId`, `recaptchaToken`, `lat`/`lng`, `skuId`, `unitPrice`, `sortOrder`), pilih salah satu dari 2 pola:

1. **Data kontekstual / statis / dibuat saat submit** (`id`, `merchantId`, `recaptchaToken`, `sortOrder`, `subtotal`): **jangan taruh di `initialValues`** — gabungkan atau transform langsung di dalam `handleSubmit` agar tidak mengotori `dirty` dan tidak ikut ter-reset saat `form.reset()`.
2. **Data turunan / injeksi per-baris dinamis** (`lat`/`lng`, `skuId`, `unitPrice`, `lineId`): simpan langsung di `initialValues` atau objek baris tanpa merender `<Input*>`, lalu isi secara programatik lewat `setValue`. Pisahkan `id` (stable key UI) dari `lineId` (ID database) agar backend bisa membedakan *insert* vs *update*.

```ts
// 1. Injeksi field backend pada 1 baris dinamis sekaligus (1x notify & 1x validate)
function onSelectProduct(rowId: string, currentRow: OrderItem, product: Product) {
  orderForm.setValue(`items.${rowId}`, {
    ...currentRow,
    productId: product.id,
    skuId: product.skuId,       // tidak dirender, ikut terkirim ke backend
    unitPrice: product.price,   // tidak dirender, ikut terkirim ke backend
  });
}

// 2. Gabungkan data kontekstual & transform payload di handleSubmit
await orderForm.handleSubmit(async (values) => {
  const recaptchaToken = await getRecaptchaToken();
  const payload = {
    ...values,
    merchantId: currentUser.merchantId,
    recaptchaToken,
    items: values.items.map(({ id: _uiKey, lineId, ...item }, idx) => ({
      ...item,
      ...(lineId !== undefined ? { id: lineId } : {}),
      sortOrder: idx + 1,
      subtotal: item.qty * item.unitPrice,
    })),
  };
  await fetch('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
});
```

> **Catatan UX**: Jika validasi gagal pada field tersembunyi (mis. koordinat `lat`/`lng` belum terbentuk), arahkan pesan error ke field pemicu (`{ address: 'Pilih titik lokasi di peta.' }`) atau form-level (`{ '': 'Koordinat lokasi belum tersedia.' }`) agar error selalu terlihat user.

### 6. Panduan Performa (`useForm` vs `useFormField`)

| Skala Form | Pola yang Disarankan | Dampak Re-render |
| :--- | :--- | :--- |
| **Kecil–Menengah (≤30 field)** | `useForm(options)` langsung di komponen | 1× render ter-batch per event di React 18+/Vue 3; sangat ringan dan simpel. |
| **Besar / Banyak Baris Dinamis (50+ field)** | Buat `createFormController(...)` di luar / `useRef`, lalu pakai `useFormField(ctrl, path)` di tiap sub-komponen input | **0 re-render** pada induk & field tetangga saat mengetik maupun saat inject hidden field. |
| **Update multi-properti pada 1 baris** | `form.setValue('items.' + rowId, { ...row, skuId, unitPrice })` | **1× `notifyForm` & 1× `validate`** alih-alih N× pemanggilan `setValue` terpisah. |

### 7. Integrasi Library Form Eksternal

Seluruh komponen `<Input*>` tetap *presentational* dan kompatibel dengan **React Hook Form** (`<Controller>`), **VeeValidate** (`useField`), dan **Angular Reactive Forms** (`FormGroup`):

::: code-group

```tsx [React Hook Form]
import { Controller, useForm } from 'react-hook-form';
import { InputText, Button } from '@km-design-system/react';

export function RhForm() {
  const { control, handleSubmit } = useForm({ defaultValues: { email: '' } });
  return (
    <form onSubmit={handleSubmit(console.log)}>
      <Controller
        name="email"
        control={control}
        rules={{ required: 'Email wajib diisi.' }}
        render={({ field, fieldState }) => (
          <InputText
            label="Email"
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            error={Boolean(fieldState.error)}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
      <Button type="submit">Kirim</Button>
    </form>
  );
}
```

```vue [VeeValidate (Vue 3)]
<script setup lang="ts">
import { useField, useForm } from 'vee-validate';
import { InputText, Button } from '@km-design-system/vue3';

const { handleSubmit } = useForm();
const { value: email, errorMessage, handleChange, handleBlur } = useField<string>(
  'email',
  (v) => (v && v.includes('@') ? true : 'Email tidak valid.')
);
const onSubmit = handleSubmit((vals) => console.log(vals));
</script>

<template>
  <form @submit.prevent="onSubmit">
    <InputText
      label="Email"
      :value="email"
      :error="Boolean(errorMessage)"
      :error-message="errorMessage"
      @value-change="handleChange"
      @blur="handleBlur"
    />
    <Button type="submit">Kirim</Button>
  </form>
</template>
```

```ts [Angular Reactive Forms]
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { InputTextModule, ButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'app-reactive-form',
  standalone: true,
  imports: [InputTextModule, ButtonModule],
  template: `
    <form (submit)="onSubmit($event)">
      <kd-input-text
        label="Email"
        [value]="emailCtrl.value || ''"
        [error]="emailCtrl.invalid && emailCtrl.touched"
        [errorMessage]="emailCtrl.invalid && emailCtrl.touched ? 'Email tidak valid.' : ''"
        (onValueChange)="emailCtrl.setValue($event)"
        (onBlur)="emailCtrl.markAsTouched()"
      ></kd-input-text>
      <kd-button type="submit">Kirim</kd-button>
    </form>
  `,
})
export class ReactiveFormExampleComponent {
  form = new FormGroup({ email: new FormControl('', [Validators.required, Validators.email]) });
  get emailCtrl() { return this.form.controls.email; }
  onSubmit(e: Event) {
    e.preventDefault();
    this.form.markAllAsTouched();
    if (this.form.valid) console.log(this.form.value);
  }
}
```

:::

## Ringkasan API Cepat

| Metode / Helper | Penggunaan Singkat |
| :--- | :--- |
| `bindField(name, opts?)` | Default input, `{ type: 'checkbox' }` untuk Checkbox/SwitchButton, `{ type: 'radio', value }` untuk RadioButton. |
| `fromRules(rules)` | Ubah aturan deklaratif menjadi `FormValidator<T>` untuk dikomposisi di `options.validate`. |
| `validate(filter?, opts?)` | Validasi 1 path, array subset (`STEPS[i]`), predicate (`p => p.startsWith('items.')`), atau semua (`undefined`). |
| `setErrors(errors, opts?)` | Suntik batch error dari API (`{ email: '...', '': 'Form error' }`); `setErrors({})` bersihkan semua error. |
| `getFormState()` | Baca `{ submitting, formError, dirty }` (di React/Vue 3/Vue 2 juga tersedia reaktif via `form.formState`). |
| `handleSubmit(onValid, onInvalid?)` | Validasi seluruh form + guard anti double-submit (`submitting`). |

Lihat tabel spesifikasi lengkap, `FieldPath<T>`, dan primitif OTP/Dropdown/File di [Headless Form Technical Guide](/guides/headless-form).

## Aksesibilitas & Keyboard

- Seluruh komponen input menghubungkan `<label for={id}>`, `aria-invalid={hasError}`, `aria-busy={validating}`, dan `aria-describedby="${id}-hint"` secara otomatis sehingga pembaca layar langsung mengumumkan pesan error saat validasi gagal.
- Gunakan `type="submit"` pada `<Button>` agar penekanan tombol `Enter` di dalam kolom input memicu `handleSubmit` secara alami.
- Komponen pilihan non-native (`DatePicker`, `TimePicker`, `InputDropdown`, `Checkbox`, `SwitchButton`, `InputOTP`) menyertakan `<input type="hidden" name>` saat prop `name` diberikan agar tetap kompatibel dengan form HTML native.

::keyboard{component="form"}

::status{component="form"}

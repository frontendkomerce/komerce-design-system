# Headless Form Controller (`createFormController` & `useForm`)

`@komerce-design/{react,vue3,svelte,vue2,angular}` menyediakan **Headless Form Controller terpusat** (`createFormController`) serta reactive hooks (`useForm` & `useFormField` pada React, Vue 3, dan Vue 2) yang dirancang khusus untuk bekerja *plug-and-play* dengan **seluruh 14 komponen form & input** (`InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `InputFileInput`, `InputFileDropZone`, `InputImageUploader`, `InputMultipleFileUpload`, `DatePicker`, `TimePicker`, `Checkbox`, `RadioButton`, `SwitchButton`, dan `Slider`) di **5 framework** tanpa dependency tambahan.

> **Demo Interaktif 5 Framework**: Uji langsung seluruh skenario form (validasi dasar & cross-field, validasi async + `AbortSignal` + `setFieldError`, matriks 14 komponen form, serta isolasi re-render per-field) di halaman native masing-masing framework:
> `/react/components/form` · `/vue3/components/form` · `/vue2/components/form` · `/svelte/components/form` · `/angular/components/form`.

---

## 1. Mengapa Satu Form Controller Terpusat?

Masalah umum saat membangun form di aplikasi multi-framework:
1. **Re-render Satu Form Penuh**: Menyimpan seluruh nilai form di satu state induk yang diperbarui tiap `onInput` menyebabkan puluhan field ikut re-render setiap kali user mengetik 1 huruf.
2. **UX Validasi Tidak Konsisten**: Sebagian form langsung menampilkan error merah pada ketikan pertama, sementara form lain baru memvalidasi saat Submit.
3. **Race Condition pada Validasi Async (`fetch`)**: Validasi ke server (cek username, email, atau kode kupon) tanpa debounce dan `AbortController` rawan menimpa input terbaru dengan response lama yang lambat.
4. **Fragmentasi Antar Framework**: *React Hook Form* hanya untuk React, *VeeValidate* hanya untuk Vue, sementara *TanStack Form* tidak mendukung Vue 2.

`createFormController` menyelesaikan keempat masalah tersebut di satu pintu:

```mermaid
flowchart TD
  Input["User Input / Blur / Submit"] --> Store["1. Per-Field Store (subscribeField / useFormField)<br/>Hanya update field yang berubah (0 re-render field lain)"]
  Store --> Sync["2. Sync Rules Gate<br/>required · minLength · maxLength · pattern · validate(val, values)"]
  Sync -->|Gagal| Err["Batalkan async aktif + tampilkan errorMessage"]
  Sync -->|Lolos & ada asyncValidate| Async["3. Async Fetch Gate<br/>validating=true · debounceMs (0ms saat submit) · AbortController · Sequence ID"]
  Async -->|Input baru masuk| Abort["Abort request lama (anti race condition)"]
  Async -->|Selesai & sequence cocok| Done["validating=false + update errorMessage"]
```

---

## 2. Fitur Utama

### A. Isolasi Re-render Per-Field (`useFormField` / `subscribeField`)
Setiap field memiliki daftar subscriber sendiri (`form.subscribeField('username', callback)` atau hook `useFormField(controller, 'username')`). Saat nilai atau status validasi `username` berubah, subscriber milik `email`, `phone`, atau `address` **tidak akan dipanggil**.

### B. Timing Validasi *"Punish Late, Reward Early"*
- **Punish Late (`onBlur` / `handleSubmit`)**: Saat user baru mulai mengetik di field yang belum pernah disentuh (`touched: false`), error belum dimunculkan hingga user keluar dari field (`onBlur`) atau menekan Submit.
- **Reward Early (`onValueChange` saat `error: true`)**: Begitu field berstatus error (`error: true`), setiap ketikan berikutnya (`setValue` / `onValueChange`) langsung memvalidasi ulang sehingga **begitu input diperbaiki, border merah dan pesan error langsung hilang seketika**.

### C. Validasi Async (`asyncValidate`) & Server Error (`setFieldError`)
- **Sync Gate Terlebih Dahulu**: `asyncValidate` **tidak akan pernah dipanggil** jika validasi sinkron (`required`, `minLength`, `pattern`, `validate`) belum lolos atau nilai masih kosong.
- **Debounce (`debounceMs`, default `300ms`)**: Menunggu user berhenti mengetik sebelum memanggil API. Saat `handleSubmit`, debounce otomatis dilewati (`0ms`) agar submit tidak tertunda.
- **Pembatalan Otomatis (`AbortSignal` + Sequence Guard)**: Meneruskan `signal: AbortSignal` langsung ke `fetch(url, { signal })`. Jika user mengetik lagi sebelum response selesai, request sebelumnya langsung di-`abort()` dan diabaikan.
- **Indikator Loading Otomatis (`validating: true`)**: Selama `asyncValidate` berjalan, `bindField` mengirimkan `validating: true` ke `<InputText>`, yang otomatis menampilkan spinner (`animate-spin`, `aria-busy="true"`).
- **Server-Side Error (`setFieldError` / `clearFieldErrors`)**: Suntikkan pesan error dari response API backend langsung ke field terkait setelah submit, lalu bersihkan secara kolektif bila diperlukan.

---

## 3. Contoh Penggunaan di 5 Framework

React, Vue 3, dan Vue 2 sudah menyediakan reactive hook **`useForm`** & **`useFormField`** langsung dari root paket `@komerce-design/{react,vue3,vue2}` (otomatis menangani langganan dan `dispose()` saat unmount). Svelte 5 dan Angular memakai **`createFormController`** secara langsung.

::: code-group

```tsx [React]
import React from 'react';
import { useForm, InputText, Checkbox, Button } from '@komerce-design/react';

export function RegistrationForm() {
  const form = useForm({
    initialValues: { username: '', email: '', password: '', confirmPassword: '', agree: false },
    rules: {
      username: {
        required: 'Username wajib diisi.',
        minLength: { value: 3, message: 'Username minimal 3 karakter.' },
        debounceMs: 300,
        asyncValidate: async (val, signal) => {
          const res = await fetch(`/api/check-username?u=${encodeURIComponent(val)}`, { signal });
          const data = await res.json();
          return data.taken ? 'Username sudah digunakan.' : null;
        },
      },
      email: {
        required: 'Email wajib diisi.',
        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
      },
      password: { required: 'Kata sandi wajib diisi.', minLength: { value: 6, message: 'Minimal 6 karakter.' } },
      confirmPassword: {
        required: 'Konfirmasi wajib diisi.',
        validate: (val, all) => (val !== all.password ? 'Konfirmasi kata sandi tidak cocok.' : null),
      },
      agree: { required: 'Wajib menyetujui syarat & ketentuan.' },
    },
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await form.handleSubmit(async (values) => {
      const res = await fetch('/api/register', { method: 'POST', body: JSON.stringify(values) });
      if (!res.ok) form.setFieldError('email', 'Email sudah terdaftar di server.');
    });
  };

  return (
    <form onSubmit={onSubmit} className="flex max-w-md flex-col gap-4" noValidate>
      <InputText label="Username" placeholder="pilih_username" {...form.bindField('username')} />
      <InputText type="email" label="Email" placeholder="nama@komerce.id" showHint={false} {...form.bindField('email')} />
      <InputText type="password" label="Kata Sandi" showHint={false} {...form.bindField('password')} />
      <InputText type="password" label="Konfirmasi Kata Sandi" showHint={false} {...form.bindField('confirmPassword')} />
      <Checkbox {...form.bindCheckboxField('agree')}>Saya menyetujui syarat &amp; ketentuan</Checkbox>
      <Button variant="primary" type="submit">Daftar Sekarang</Button>
    </form>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import { computed } from 'vue';
import { useForm, InputText, Checkbox, Button } from '@komerce-design/vue3';

const form = useForm({
  initialValues: { username: '', email: '', agree: false },
  rules: {
    username: {
      required: 'Username wajib diisi.',
      minLength: { value: 3, message: 'Username minimal 3 karakter.' },
      debounceMs: 300,
      asyncValidate: async (val, signal) => {
        const res = await fetch(`/api/check-username?u=${encodeURIComponent(val)}`, { signal });
        const data = await res.json();
        return data.taken ? 'Username sudah digunakan.' : null;
      },
    },
    email: {
      required: 'Email wajib diisi.',
      pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
    },
    agree: { required: 'Wajib menyetujui syarat & ketentuan.' },
  },
});

const usernameField = computed(() => { void form.values.value; return form.bindField('username'); });
const emailField = computed(() => { void form.values.value; return form.bindField('email'); });
const agreeField = computed(() => { void form.values.value; return form.bindCheckboxField('agree'); });

async function onSubmit() {
  await form.handleSubmit((values) => console.log('Form valid:', values));
}
</script>

<template>
  <form class="flex max-w-md flex-col gap-4" novalidate @submit.prevent="onSubmit">
    <InputText label="Username" placeholder="pilih_username" v-bind="usernameField" />
    <InputText type="email" label="Email" placeholder="nama@komerce.id" :show-hint="false" v-bind="emailField" />
    <Checkbox v-bind="agreeField">Saya menyetujui syarat &amp; ketentuan</Checkbox>
    <Button variant="primary" type="submit">Daftar Sekarang</Button>
  </form>
</template>
```

```vue [Vue 2]
<script>
// `useForm` (Vue 2 runtime) membungkus createFormController dengan Vue.observable
// sehingga `form.bindField(...)` otomatis reaktif tanpa mixin atau subscribe manual.
import { useForm, InputText, Checkbox, Button } from '@komerce-design/vue2';

export default {
  components: { InputText, Checkbox, Button },
  data() {
    return {
      form: useForm({
        initialValues: { username: '', email: '', agree: false },
        rules: {
          username: {
            required: 'Username wajib diisi.',
            minLength: { value: 3, message: 'Username minimal 3 karakter.' },
            debounceMs: 300,
            asyncValidate: async (val, signal) => {
              const res = await fetch(`/api/check-username?u=${encodeURIComponent(val)}`, { signal });
              const data = await res.json();
              return data.taken ? 'Username sudah digunakan.' : null;
            },
          },
          email: {
            required: 'Email wajib diisi.',
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
          },
          agree: { required: 'Wajib menyetujui syarat & ketentuan.' },
        },
      }),
    };
  },
  beforeDestroy() {
    this.form.dispose();
  },
  methods: {
    async onSubmit() {
      await this.form.handleSubmit((values) => console.log('Form valid:', values));
    },
  },
};
</script>

<template>
  <form class="flex max-w-md flex-col gap-4" novalidate @submit.prevent="onSubmit">
    <InputText label="Username" placeholder="pilih_username" v-bind="form.bindField('username')" />
    <InputText type="email" label="Email" placeholder="nama@komerce.id" :show-hint="false" v-bind="form.bindField('email')" />
    <Checkbox v-bind="form.bindCheckboxField('agree')">Saya menyetujui syarat &amp; ketentuan</Checkbox>
    <Button variant="primary" type="submit">Daftar Sekarang</Button>
  </form>
</template>
```

```svelte [Svelte 5]
<script lang="ts">
  import { onDestroy } from 'svelte';
  import { createFormController, InputText, Checkbox, Button } from '@komerce-design/svelte';

  const form = createFormController({
    initialValues: { username: '', email: '', agree: false },
    rules: {
      username: {
        required: 'Username wajib diisi.',
        minLength: { value: 3, message: 'Username minimal 3 karakter.' },
        debounceMs: 300,
        asyncValidate: async (val, signal) => {
          const res = await fetch(`/api/check-username?u=${encodeURIComponent(val)}`, { signal });
          const data = await res.json();
          return data.taken ? 'Username sudah digunakan.' : null;
        },
      },
      email: {
        required: 'Email wajib diisi.',
        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
      },
      agree: { required: 'Wajib menyetujui syarat & ketentuan.' },
    },
  });

  let usernameProps = $state(form.bindField('username'));
  let emailProps = $state(form.bindField('email'));
  let agreeProps = $state(form.bindCheckboxField('agree'));

  const unsub = form.subscribe(() => {
    usernameProps = form.bindField('username');
    emailProps = form.bindField('email');
    agreeProps = form.bindCheckboxField('agree');
  });

  onDestroy(() => {
    unsub();
    form.dispose();
  });

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    await form.handleSubmit((values) => console.log('Form valid:', values));
  }
</script>

<form class="flex max-w-md flex-col gap-4" novalidate onsubmit={onSubmit}>
  <InputText label="Username" placeholder="pilih_username" {...usernameProps} />
  <InputText type="email" label="Email" placeholder="nama@komerce.id" showHint={false} {...emailProps} />
  <Checkbox {...agreeProps}>Saya menyetujui syarat &amp; ketentuan</Checkbox>
  <Button variant="primary" type="submit">Daftar Sekarang</Button>
</form>
```

```ts [Angular]
import { Component, OnDestroy } from '@angular/core';
import { ButtonModule, CheckboxModule, InputTextModule, createFormController } from '@komerce-design/angular';

@Component({
  selector: 'app-registration-form',
  standalone: true,
  imports: [ButtonModule, CheckboxModule, InputTextModule],
  template: `
    <form class="flex max-w-md flex-col gap-4" novalidate (submit)="onSubmit($event)">
      <kd-input-text
        label="Username"
        placeholder="pilih_username"
        [value]="username.value"
        [error]="username.error"
        [errorMessage]="username.errorMessage"
        [validating]="username.validating"
        (onValueChange)="username.onValueChange($event)"
        (onBlur)="username.onBlur()"
      ></kd-input-text>
      <kd-input-text
        type="email"
        label="Email"
        placeholder="nama@komerce.id"
        [showHint]="false"
        [value]="email.value"
        [error]="email.error"
        [errorMessage]="email.errorMessage"
        (onValueChange)="email.onValueChange($event)"
        (onBlur)="email.onBlur()"
      ></kd-input-text>
      <kd-checkbox
        [checked]="agree.checked"
        [error]="agree.error"
        [errorMessage]="agree.errorMessage"
        (onCheckedChange)="agree.onCheckedChange($event)"
      >
        Saya menyetujui syarat &amp; ketentuan
      </kd-checkbox>
      <kd-button variant="primary" type="submit">Daftar Sekarang</kd-button>
    </form>
  `,
})
export class RegistrationFormComponent implements OnDestroy {
  form = createFormController({
    initialValues: { username: '', email: '', agree: false },
    rules: {
      username: {
        required: 'Username wajib diisi.',
        minLength: { value: 3, message: 'Username minimal 3 karakter.' },
        debounceMs: 300,
        asyncValidate: async (val, signal) => {
          const res = await fetch(`/api/check-username?u=${encodeURIComponent(val)}`, { signal });
          const data = await res.json();
          return data.taken ? 'Username sudah digunakan.' : null;
        },
      },
      email: {
        required: 'Email wajib diisi.',
        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
      },
      agree: { required: 'Wajib menyetujui syarat & ketentuan.' },
    },
  });

  username = this.form.bindField('username');
  email = this.form.bindField('email');
  agree = this.form.bindCheckboxField('agree');

  private unsub = this.form.subscribe(() => {
    this.username = this.form.bindField('username');
    this.email = this.form.bindField('email');
    this.agree = this.form.bindCheckboxField('agree');
  });

  async onSubmit(e: Event) {
    e.preventDefault();
    await this.form.handleSubmit((values) => console.log('Form valid:', values));
  }

  ngOnDestroy() {
    this.unsub();
    this.form.dispose();
  }
}
```

:::

---

## 4. API Reference

### `createFormController(options)` & `useForm(optionsOrController)`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `initialValues` | `T extends Record<string, any>` | — | Nilai awal untuk setiap field di dalam form. |
| `rules` | `{ [K in keyof T]?: FormFieldRule<T[K], T> }` | `{}` | Konfigurasi aturan validasi sinkron & asinkron per field. |

### `FormFieldRule<V, All>`

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `required` | `boolean \| string` | `false` | Menolak nilai kosong/whitespace (`false` untuk boolean). Berikan `string` untuk pesan error custom. |
| `minLength` | `number \| { value: number; message: string }` | — | Panjang karakter minimum (dilewati jika nilai masih kosong). |
| `maxLength` | `number \| { value: number; message: string }` | — | Panjang karakter maksimum. |
| `pattern` | `RegExp \| { value: RegExp; message: string }` | — | Validasi pola RegExp (misal email, nomor telepon, kode pos). |
| `validate` | `(value: V, values: All) => string \| null \| undefined` | — | Fungsi validasi sinkron custom (dapat membaca field lain lewat `values`, misal konfirmasi password). |
| `asyncValidate` | `(value: V, signal: AbortSignal, values: All) => Promise<string \| null \| undefined>` | — | Fungsi validasi asinkron (`fetch`). Hanya dijalankan jika seluruh aturan sinkron di atas lolos. |
| `debounceMs` | `number` | `300` | Waktu tunda (ms) sebelum menjalankan `asyncValidate` saat `change`/`blur`. |

### Metode Instance Controller

| Method | Signature | Description |
| :--- | :--- | :--- |
| `bindField` | `(name) => { name, value, errorMessage, error, validating, onValueChange, onBlur }` | Binding siap pakai untuk `InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `DatePicker`, `TimePicker`, `Slider`, dan komponen file. |
| `bindCheckboxField` | `(name) => { name, checked, errorMessage, error, onCheckedChange, onBlur }` | Binding boolean untuk `Checkbox` dan `SwitchButton` (langsung memvalidasi saat di-toggle). |
| `bindRadioField` | `(name, optionValue) => { name, value, checked, errorMessage, error, onValueChange, onChange, onBlur }` | Binding opsi tunggal untuk grup `RadioButton`. |
| `getFieldState` | `(name) => FormFieldState` | Membaca snapshot `{ value, errorMessage, error, validating, touched, dirty }` milik satu field. |
| `getValues` | `() => T` | Mengembalikan object seluruh nilai field saat ini. |
| `setValue` | `(name, value, opts?: { shouldValidate?: boolean }) => void` | Mengubah nilai field, memperbarui `dirty`, dan menjalankan validasi ulang jika field sedang error atau `shouldValidate: true`. |
| `handleBlur` | `(name) => void` | Menandai `touched = true` dan memicu validasi field. |
| `validateField` | `(name, trigger?: 'change' \| 'blur' \| 'submit') => Promise<string>` | Menjalankan validasi sinkron & asinkron untuk satu field dan mengembalikan pesan error (`''` jika valid). |
| `setFieldError` | `(name, message: string) => void` | Membatalkan async aktif pada field dan menyuntikkan pesan error manual (mis. error dari API server). |
| `clearFieldErrors` | `() => void` | Menghapus seluruh pesan error pada semua field tanpa mengubah nilai input. |
| `subscribeField` | `(name, listener: (state: FormFieldState) => void) => () => void` | Mendaftarkan listener yang hanya dipanggil saat field `name` berubah. Mengembalikan fungsi `unsubscribe`. |
| `subscribe` | `(listener: () => void) => () => void` | Mendaftarkan listener level form. |
| `handleSubmit` | `(onValid: (values: T) => void \| Promise<void>, onInvalid?: (errors: Record<string, string>) => void) => Promise<boolean>` | Memvalidasi seluruh field secara paralel (`debounce = 0ms`). Memanggil `onValid(values)` hanya jika seluruh field valid. |
| `reset` | `(nextInitialValues?: T) => void` | Membatalkan seluruh request async aktif dan mengembalikan semua field ke `initialValues`. |
| `dispose` | `() => void` | Membersihkan seluruh timer debounce dan membatalkan `AbortController` aktif saat komponen unmount. |

---

## 5. Matriks 14 Komponen Form *Plug-and-Play*

| Komponen | Helper Binding | Tipe Nilai `initialValues` | Catatan & Callback Dinamis |
| :--- | :--- | :--- | :--- |
| `InputText`, `InputTextArea` | `bindField` | `string` | Mengikat `value`, `error`, `errorMessage`, `validating`, `onValueChange`, `onBlur`. Mendukung `hint?: string \| ((val: string) => string)`. |
| `InputDropdown` | `bindField` | `string` | Mengikat nilai opsi terpilih (`value`), mendukung `displayValue?: string \| ((val: string) => string)`. |
| `InputOTP` | `bindField` | `string` | Mengikat string kode OTP (`length` digit) + paste & roving keyboard focus. |
| `InputFileInput`, `InputFileDropZone`, `InputImageUploader` | `bindField` | `string` | Menyinkronkan `fileName` ↔ `value` serta memicu `onValueChange(fileName)` saat file dipilih atau dihapus. |
| `InputMultipleFileUpload` | `bindField` | `File[] \| any[]` | Menyinkronkan daftar file (`files` ↔ `value`) dan mendukung `fileCount?: string \| ((count: number) => string)`. |
| `DatePicker` | `bindField` | `string \| number` | Mengikat output ISO (`YYYY-MM-DD`, rentang, `YYYY-MM`, `YYYY`) dan mendukung `hint`/`displayValue` berbasis fungsi `(date: DatePickerFormatArg) => string`. |
| `TimePicker` | `bindField` | `string` | Mengikat waktu (`HH:mm` / `HH:mm:ss`), mendukung mode 12/24 jam dan `hint` dinamis. |
| `Checkbox`, `SwitchButton` | `bindCheckboxField` | `boolean` | Mengikat `checked`, `error`, `errorMessage`, `onCheckedChange`, `onBlur`. |
| `RadioButton` | `bindRadioField(name, opt)` | `string` | Mengikat opsi radio terpilih (`checked: state.value === optionValue`). |
| `Slider` | `bindField` | `number` | Mengikat nilai numerik (`min..max`) dan mendukung `label`, `hint`, serta `formatValue?: (val: number) => string`. |

---

## 6. Kapan Pakai `useForm` / `createFormController` vs Library Eksternal?

| Kebutuhan | Rekomendasi |
| :--- | :--- |
| Proyek baru atau lintas 5 framework (termasuk Vue 2), butuh zero-dependency + validasi async `AbortSignal` | **`useForm` / `createFormController`** bawaan `@komerce-design/*` |
| Proyek React eksisting sudah memakai **React Hook Form** + Zod / Yup | Pakai `<Controller>` RHF → sambungkan ke `value`, `onValueChange`, `onBlur`, `error`, `errorMessage` |
| Proyek Vue 3 eksisting sudah memakai **VeeValidate** | Pakai `useField` → sambungkan `value`, `errorMessage`, `@value-change="handleChange"`, `@blur="handleBlur"` |
| Proyek Angular eksisting sudah memakai **Reactive Forms (`FormGroup`)** | Sambungkan `[value]="ctrl.value"`, `(onValueChange)="ctrl.setValue($event)"`, `(onBlur)="ctrl.markAsTouched()"` |

::: code-group

```tsx [React Hook Form]
import { Controller, useForm } from 'react-hook-form';
import { InputText, Button } from '@komerce-design/react';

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
import { InputText, Button } from '@komerce-design/vue3';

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
import { InputTextModule, ButtonModule } from '@komerce-design/angular';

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

---

## 7. Headless Primitives untuk OTP, Dropdown & File Upload (`core-form` & `core-file`)

Selain `createFormController`, paket `@komerce-design/{react,vue3,svelte,vue2,angular}` juga mengekspor fungsi primitif murni (SSR-safe) untuk membangun input custom:

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `computeOtpDigits` | `(value?: string, length?: number) => string[]` | Memecah string OTP menjadi array slot karakter sepanjang `length` (default `6`). |
| `applyOtpChar` | `(value?: string, index?: number, rawChar?: string, length?: number) => string` | Memperbarui 1 digit OTP pada `index` tertentu tanpa merusak digit di posisi lain. |
| `applyOtpPasteString` | `(pasted?: string, length?: number) => string` | Membersihkan whitespace dari teks clipboard dan memotong sesuai panjang slot OTP. |
| `handleOtpInputEvent` | `(event, index, currentValue, length, onChange?) => void` | Menangani input karakter OTP dan otomatis memindahkan fokus ke kotak input berikutnya (`focusSiblingInput(event, 1)`). |
| `handleOtpKeyDownEvent` | `(event, index, currentValue, length, onChange?) => void` | Menangani navigasi keyboard `Backspace`, `ArrowLeft`, dan `ArrowRight` antar slot OTP. |
| `handleOtpPasteEvent` | `(event, length, onChange?) => void` | Menangani event `paste` clipboard langsung ke seluruh kotak OTP. |
| `getDropdownOptions` | `(options?: ReadonlyArray<DropdownOptionInput>, query?: string, selectedValue?: string) => DropdownOptionEntry[]` | Menormalisasi array `string \| { label, value, disabled? }` menjadi `{ label, value, selected, disabled }[]` yang sudah difilter terhadap `query`. |
| `filterDropdownOptions` | `<T extends { label: string; value: string }>(options: T[], query?: string) => T[]` | Memfilter daftar opsi dropdown secara case-insensitive berdasarkan `query`. |
| `extractFilesFromEvent` | `(event: unknown) => { files: unknown[]; firstFileName: string; previewUrl: string }` | Mengekstrak daftar `File` dari event `<input type="file">` maupun drag-and-drop (`dataTransfer.files`) dan membuat Object URL preview gambar secara aman (SSR-safe). |
| `handleFileSelectEvent` | `(event, onFileNameChange?, onFilesChange?, onPreviewChange?) => ExtractedFileResult` | Handler terpadu untuk perubahan file input / drop zone. |
| `clearFileInputEvent` | `(event, onFileNameChange?, onFilesChange?, onClear?) => void` | Mereset elemen `<input type="file">` DOM dan mengosongkan state nama/daftar file. |

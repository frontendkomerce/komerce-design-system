# Headless Form Controller — Arsitektur & Detail Teknis (`core-form`)

`@km-design-system/{react,vue3,svelte,vue2,angular}` menyediakan **Headless Form Controller** (`createFormController`, `fromRules`) beserta reactive adapters (`useForm` & `useFormField` di React, Vue 3, dan Vue 2) yang bekerja *plug-and-play* dengan seluruh **14 komponen form & input** di 5 framework tanpa dependency pihak ketiga.

> **Panduan Implementasi di Project**: Untuk contoh penerapan kasus bisnis (multi-component, multi-page/multi-step wizard, nested & dynamic form, serta validasi lewat API end-to-end) dan playground interaktif 5 framework, lihat halaman komponen [Form](/components/form).

---

## 1. Arsitektur 3 Primitive Ortogonal

Alih-alih menambah 1 API khusus untuk setiap kasus bisnis (`when`, `deps`, `registerField`, wizard API), `createFormController` dirancang di atas **3 primitive ortogonal** yang saling berkomposisi:

1. **External Reactive State Tree** — store murni di luar komponen (`values` + `baseValues` + granular `subscribeField(path)` + `subscribe()`). Karena tidak terikat lifecycle komponen, satu instance controller dapat dibagikan antar sub-komponen maupun antar halaman/route.
2. **Composable Validator Contract** — validasi dimodelkan sebagai fungsi murni `(values, { signal, paths }) => FormErrors<T> | Promise<FormErrors<T>>` (tunggal atau array). Aturan deklaratif `rules` / `fromRules(rules)` dan adapter schema (Zod/Valibot/Standard Schema) sama-sama menghasilkan kontrak ini.
3. **Minimal Lifecycle Primitives** — `setValue`, `handleBlur`, `validate(filter?, opts?)`, `setErrors(errors, opts?)`, `handleSubmit`, `reset`, dan `dispose`.

```mermaid
flowchart TD
  Input["setValue / handleBlur / validate(filter?) / handleSubmit"] --> Store["1. Path-Addressed Store (getByPath / setByPath)<br/>Per-field subscribeField(path) · 0 re-render field lain"]
  Store --> Sync["2. Sync Gate (rules &amp; sync validate)<br/>required · minLength · maxLength · pattern · validate(v, ctx)"]
  Sync -->|Gagal| Err["Batalkan async aktif + set errorMessage"]
  Sync -->|Lolos &amp; ada async| Async["3. Async Gate (Field asyncValidate &amp; Form async validate)<br/>debounceMs (0ms saat validate/submit) · AbortController · Sequence ID"]
  Async -->|Input baru masuk| Abort["Abort request lama (anti race condition)"]
  Async -->|Selesai &amp; sequence cocok| Done["validating=false · update field error / formError"]
```

---

## 2. Type Safety & Path Engine (`FieldPath<T>`)

Untuk pengguna TypeScript (React, Vue 3, Svelte, Angular), `core-form` menyediakan tipe rekursif *zero-cost* (hilang saat compile, sehingga Vue 2 JS tetap berjalan tanpa anotasi tipe):

- **`FieldPath<T>`** (dibatasi kedalaman 4 level agar tidak memicu *excessively deep type instantiation*): menghasilkan union path flat (`'email'`), nested object (`'shipping.city'`), dan array object (`` `items.${string}.qty` ``).
- **`FieldValue<T, P>`**: menurunkan tipe value persis pada path `P` (mis. `FieldValue<OrderForm, 'shipping.zip'>` → `number`).
- **`FormErrors<T>`**: `Partial<Record<FieldPath<T> | '', string>>` — key `''` merepresentasikan **form-level error** (`getFormState().formError`).

### Perilaku Path di Runtime
- **Plain Object vs Atomic Array**: Hanya *plain object* yang ditelusuri sebagai container nested. Array nilai atomik seperti `File[]` (`InputMultipleFileUpload`) atau `string[]` (`InputDropdown` multi-select) tetap diperlakukan sebagai satu nilai leaf utuh.
- **Stable Row ID pada Array Object**: `getByPath` dan `setByPath` mengenali segmen indeks numerik (`items.0.name`) **maupun** properti `.id` (`items.row-1.name`). Menggunakan stable ID mencegah state `error`, `dirty`, atau `asyncValidate` bergeser ke baris lain saat baris di tengah dihapus.
- **Auto-Pruning Anak yang Dihapus**: Saat `setValue('items', nextItems)` menghapus baris tertentu, controller otomatis membatalkan timer/`AbortController` dan menghapus key anak `items.<deletedId>.*` dari store internal.
- **Keamanan (`isSafePath`)**: Setiap segmen path (`path.split('.')`) divalidasi menolak `__proto__`, `constructor`, dan `prototype` — baik di `setValue`, `getFieldState`, `validate`, maupun `setErrors` (termasuk payload error dari API).

---

## 3. Siklus Validasi & Timing (`validationMode`)

Secara default (`validationMode: 'onTouched'`), controller menerapkan pola **Punish Late, Reward Early**:

| Mode | Validasi Pertama Dipicu | Re-validasi Saat `error: true` | Cocok Untuk |
| :--- | :--- | :--- | :--- |
| `'onTouched'` *(default)* | `onBlur`, `validate()`, `handleSubmit()` (serta toggle checkbox/radio) | Ya (*Reward Early* tiap `setValue`) | Mayoritas form bisnis |
| `'onChange'` (*Punish Early*) | Setiap `setValue`, `onBlur`, `validate()`, `handleSubmit()` | Ya | Validasi *real-time* (kekuatan password, format kode) |
| `'onBlur'` | `onBlur`, `validate()`, `handleSubmit()` | Ya | Form panjang dengan validasi per-field saat pindah fokus |
| `'onSubmit'` | Hanya `validate()` & `handleSubmit()` | Ya (setelah gagal) | Form singkat tanpa error dini |

- **Override Per-Field**: Setiap entri di `rules[path]` dapat menetapkan `validationMode` sendiri.
- **Isolasi Error pada Composable `validate`**: Saat `options.validate` berjalan akibat `setValue`, error hanya diterapkan pada field aktif serta field lain yang sudah `touched` atau sedang `error`, sehingga mengetik di `password` langsung menyinkronkan `confirmPassword` yang sudah terisi tanpa membuat field lain yang belum disentuh menjadi merah.

---

## 4. Arsitektur Validasi Asinkron (API) & Concurrency

`core-form` memisahkan validasi asinkron menjadi **3 jalur yang saling melengkapi**:

1. **Per-Field Async (`rules[path].asyncValidate`)**:
   - **Sync Gate Dulu**: tidak dipanggil jika aturan sinkron gagal atau nilai kosong.
   - **Debounce**: menunggu `debounceMs` (default `300ms`) saat mengetik; otomatis `0ms` saat `validate()` / `handleSubmit()`.
   - **Anti Race Condition**: setiap panggilan membuat `AbortController` baru + increment `seqs[path]`. Input baru membatalkan request sebelumnya dan mengabaikan response lama.
   - **Status Loading**: selama berjalan, `bindField` mengirim `validating: true` ke komponen input (spinner + `aria-busy="true"`).
2. **Form-Level Async (`options.validate`)**:
   - Menerima `(values, { signal, paths }) => Promise<FormErrors<T>>`.
   - Memiliki `formAborter` & `formSeq` terpisah dari per-field async agar tidak saling membatalkan.
   - Jika melempar error non-`AbortError` (mis. network down), pesan error otomatis jatuh ke `formError` (`errors['']`).
3. **Batch Server Error (`setErrors`) & Anti Double-Submit (`submitting`)**:
   - `setErrors(errorMap, { merge?: boolean })` menyuntikkan error HTTP 422 secara batch (termasuk form-level `errors['']`) sambil membatalkan async in-flight pada field terdampak. `setErrors({})` membersihkan seluruh error.
   - `handleSubmit` mengunci flag `submitting = true` (dapat dibaca lewat `getFormState().submitting` atau `form.formState.submitting`) dan menolak klik ganda sampai promise `onValid` selesai (`try/finally`).

---

## 5. Lifecycle, Ownership, Performa & Isolasi Re-render

- **Isolasi Per-Field (`subscribeField` / `useFormField`)**: Setiap path memiliki `Set` listener terpisah (`fieldListeners[path]`). Mutasi `email` tidak memanggil subscriber `username`, dan mutasi *hidden field* tanpa subscriber tidak memicu re-render komponen input mana pun.
- **Global Listener (`useForm` / `subscribe`)**: Setiap `setValue` juga memanggil `notifyForm()` sehingga komponen yang memakai `useForm()` akan mengambil snapshot `getValues()` baru. Di React 18/19 dan Vue 3, beberapa `setValue` sinkron dalam satu event handler otomatis ter-batch menjadi 1× render, namun `getValues()` dan `options.validate` tetap berjalan per panggilan. Untuk form besar (50+ field atau banyak baris dinamis), gunakan `createFormController` + `useFormField` per komponen atau perbarui satu objek baris sekaligus (`setValue('items.' + rowId, nextRow)`).
- **Ownership (`owned = true | false`)**:
  - `useForm(options)` membuat controller sendiri (`owned = true`) dan memanggil `controller.dispose()` saat komponen unmount.
  - `useForm(sharedController)` memakai instance eksternal (`owned = false`): saat komponen/halaman unmount, hanya listener komponen itu yang dilepas — state controller tetap hidup untuk multi-component & multi-page.
- **Teardown (`dispose()`)**: Membatalkan seluruh timer & `AbortController` (per-field maupun form-level) serta mengosongkan `formListeners` dan seluruh `fieldListeners`.

---

## 6. Referensi API Lengkap

### A. Opsi Konfigurasi (`FormControllerOptions<T>`)

| Opsi | Tipe | Default | Deskripsi |
| :--- | :--- | :--- | :--- |
| `initialValues` | `T extends Record<string, any>` | — | Nilai awal form (flat maupun nested/array); di-clone aman dan dipulihkan saat `reset()`. |
| `rules` | `{ [K in FieldPath<T>]?: FormFieldRule<FieldValue<T, K>, T> }` | `{}` | Aturan per-path: `required`, `minLength`, `maxLength`, `pattern`, `validate`, `asyncValidate`, `debounceMs`, `validationMode`. Juga meneruskan `required` & `maxLength` ke `bindField`. |
| `validate` | `FormValidator<T> \| readonly FormValidator<T>[]` | `[]` | Fungsi validator composable `(values, { signal, paths }) => FormErrors<T> \| Promise<FormErrors<T>>`. |
| `validateDebounceMs` | `number` | `0` | Debounce (ms) untuk `options.validate` saat `setValue` (selalu `0ms` pada `handleBlur`, `validate()`, `handleSubmit()`). |
| `validationMode` | `'onTouched' \| 'onChange' \| 'onBlur' \| 'onSubmit'` | `'onTouched'` | Timing validasi default form. |

### B. Helper & Metode Controller

| Simbol | Signature | Deskripsi |
| :--- | :--- | :--- |
| `fromRules` | `<T>(rules) => FormValidator<T>` | Mengubah objek `rules` sinkron menjadi `FormValidator<T>` agar dapat dikomposisi di dalam `options.validate: [fromRules(...), customFn]`. |
| `bindField` | `(name, opts?: { type?: 'value' \| 'checkbox' \| 'radio', value? })` | Binder tunggal untuk seluruh 14 komponen form: default (`value`/`onValueChange`), `{ type: 'checkbox' }` (`checked`/`onCheckedChange`), dan `{ type: 'radio', value }` (`checked`/`value`/`onValueChange`/`onChange`). |
| `getFieldState` | `(name) => FormFieldState<V>` | Snapshot `{ value, errorMessage, error, validating, touched, dirty }` satu path. |
| `getFormState` | `() => FormStateSnapshot` | Snapshot level form `{ submitting, formError, dirty }`. |
| `getSnapshot` | `() => Readonly<{ values: T; formState: FormStateSnapshot }>` | Snapshot global ter-cache (*referentially stable*) yang kompatibel langsung dengan React `useSyncExternalStore` dan kontrak store seragam lintas `form`/`table`/`overlay`. |
| `getValues` | `() => T` | Merekonstruksi seluruh nilai form (flat maupun nested/array) tanpa memutasi `initialValues`. |
| `setValue` | `(name, value, opts?: { shouldValidate?: boolean }) => void` | Memperbarui nilai path, `dirty`, mem-prune anak array/object yang terhapus, dan memicu validasi sesuai `validationMode`. |
| `handleBlur` | `(name) => void` | Menandai `touched = true` dan memicu validasi (kecuali mode `'onSubmit'`). |
| `validate` | `(filter?: FieldPath<T> \| FieldPath<T>[] \| ((path: string) => boolean), opts?: { touch?: boolean }) => Promise<{ valid, errors }>` | Validasi 1 path, subset array (multi-step), predicate (dynamic group), atau seluruh form (`undefined`). Melewati debounce (`0ms`). |
| `setErrors` | `(errors: FormErrors<T>, opts?: { merge?: boolean }) => void` | Suntik error batch (termasuk form-level `''`) dan batalkan async aktif. `setErrors({})` membersihkan seluruh error. |
| `subscribeField` | `(name, listener) => () => void` | Langganan granular untuk satu path (0 re-render field lain). |
| `subscribe` | `(listener) => () => void` | Langganan perubahan state form secara global (dipakai untuk persistence, auto-save, dsb.). |
| `handleSubmit` | `(onValid, onInvalid?) => Promise<boolean>` | Guard anti double-submit (`submitting`), jalankan `validate()`, lalu panggil `onValid(values)` atau `onInvalid(errors)`. |
| `reset` | `(nextInitialValues?: T) => void` | Batalkan seluruh async aktif, bersihkan `formError`, dan kembalikan state ke `initialValues` (atau nilai baru). |
| `dispose` | `() => void` | Bersihkan seluruh timer, `AbortController`, `formListeners`, dan `fieldListeners`. |

### C. Pemetaan 14 Komponen Form dengan `bindField`

| Komponen | Cara Binding | Tipe Nilai |
| :--- | :--- | :--- |
| `InputText`, `InputTextArea`, `InputDropdown`, `InputOTP`, `DatePicker`, `TimePicker` | `bindField('path')` | `string` (atau `string[]` untuk multi-select dropdown) |
| `Slider` | `bindField('path')` | `number` |
| `InputFileInput`, `InputFileDropZone`, `InputImageUploader`, `InputMultipleFileUpload` | `bindField('path')` | `string \| File \| File[]` |
| `Checkbox`, `SwitchButton` | `bindField('path', { type: 'checkbox' })` | `boolean` |
| `RadioButton` | `bindField('path', { type: 'radio', value: 'opt' })` | `string` |

---

## 7. Headless Primitives untuk OTP, Dropdown & File Upload (`core-form` & `core-file`)

Selain `createFormController`, paket `@km-design-system/{react,vue3,svelte,vue2,angular}` juga mengekspor fungsi primitif murni (SSR-safe) untuk membangun input custom:

| Fungsi | Signature | Deskripsi |
| :--- | :--- | :--- |
| `computeOtpDigits` | `(value?: string, length?: number) => string[]` | Memecah string OTP menjadi array slot karakter sepanjang `length` (default `6`). |
| `applyOtpChar` | `(value?: string, index?: number, rawChar?: string, length?: number) => string` | Memperbarui 1 digit OTP pada `index` tertentu tanpa merusak digit di posisi lain. |
| `applyOtpPasteString` | `(pasted?: string, length?: number) => string` | Membersihkan whitespace dari teks clipboard dan memotong sesuai panjang slot OTP. |
| `handleOtpInputEvent` | `(event, index, currentValue, length, onChange?) => void` | Menangani input karakter OTP dan otomatis memindahkan fokus ke kotak input berikutnya. |
| `handleOtpKeyDownEvent` | `(event, index, currentValue, length, onChange?) => void` | Menangani navigasi keyboard `Backspace`, `ArrowLeft`, dan `ArrowRight` antar slot OTP. |
| `handleOtpPasteEvent` | `(event, length, onChange?) => void` | Menangani event `paste` clipboard langsung ke seluruh kotak OTP. |
| `getDropdownOptions` | `(options?, query?, selectedValue?, maxSelected?) => DropdownOptionEntry[]` | Menormalisasi dan memfilter opsi dropdown beserta status `selected` & `disabled`. |
| `filterDropdownOptions` | `<T extends { label: string; value: string }>(options: T[], query?: string) => T[]` | Memfilter daftar opsi dropdown secara case-insensitive. |
| `extractFilesFromEvent` | `(event: unknown) => { files, firstFileName, previewUrl }` | Mengekstrak daftar `File` dari `<input type="file">` / drag-and-drop secara SSR-safe. |
| `handleFileSelectEvent` | `(event, onFileNameChange?, onFilesChange?, onPreviewChange?) => ExtractedFileResult` | Handler terpadu untuk perubahan file input / drop zone. |
| `clearFileInputEvent` | `(event, onFileNameChange?, onFilesChange?, onClear?) => void` | Mereset elemen `<input type="file">` DOM dan mengosongkan state file. |

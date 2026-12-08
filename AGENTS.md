# Komerce Design System — Panduan AI Agent (`AGENTS.md`)

Kontrak kerja untuk setiap agent (`agy`, Claude Code, OpenCode, Cursor) di repo ini. Library Mitosis dikompilasi ke React, Vue 3, Vue 2, Angular, dan Svelte; aturan di bawah berlaku untuk kelima target.

## 0. Ringkas (baca dulu)

**PRINSIP**
- **Platform-First, Simple by Default**: dahulukan HTML, CSS, dan istilah/kontrak API standar (Web Platform maupun konvensi matang lintas ekosistem yang bisa diintegrasikan) sebelum membuat abstraksi baru; default presentational layer selalu sederhana & ringan, kompleksitas hadir *opt-in* lewat komposisi dengan core.
- **Orthogonal Primitives, Not Patches**: kustomisasi lahir dari sedikit primitif yang saling lepas, bukan menumpuk flag, prop khusus, atau tambalan AST di compiler.
- **Auditable by Construction**: logika inti harus pure, transisi & side-effect eksplisit di satu tempat, dan terpisah bersih dari styling maupun *quirk* framework.

**WAJIB**
- Inspeksi Figma dulu: `pnpm komerce inspect <Component>` sebelum mengubah tampilan (§2).
- Edit sumber saja: `src/{components,icons,examples}/*.lite.tsx`, `src/knowledge.json`, Tier 1 `core-*.ts`, adapter compiler (peta §1).
- Perilaku/state → controller Tier 1; kebutuhan khusus satu target → adapter. Komponen tetap stateless (§3, §4).
- Setiap perbaikan bug punya test yang **gagal di kode lama** dan lulus sesudahnya.
- Selesai = `make check` lulus **dan** `make audit` lulus (§8).

**DILARANG**
- `useStore`, hook React, `document.*`/`window.*`, `const` lokal di body komponen, prop shadowing, JSX sebagai nilai prop.
- Hack per target di `.lite.tsx` (percabangan framework, `as any`, id konkret).
- Mengedit file hasil generate (§7): `library/*`, `apps/docs-{react,vue3,vue2,svelte,angular}/dist`, `src/components/utils.ts`.
- Warna arbitrer (`bg-[#2563eb]`); pakai token semantik.

## 1. Peta: ubah di mana

| Yang diubah | File |
|---|---|
| Markup, kelas, ARIA statis, props komponen | `src/components/<Name>.lite.tsx` (≤80 baris non-kosong) |
| State interaksi (open, value, view mode, drag, timer, fokus) | `packages/mitosis-compiler/src/core-controller-*.ts` — spec `<camelName>Controller`, mis. `datePickerController` |
| Logika murni (tanggal, tabel, chart, a11y keyboard, floating, modal, URL) | `packages/mitosis-compiler/src/core-*.ts` |
| Perbedaan satu framework (event, atribut, slot, lifecycle) | `adapter-{react,vue3,vue2,svelte,angular}.ts`, `host-*.ts`, `angular-template.ts`, `vue2-aria.ts`, `icon-slots.ts`, `ast-helpers.ts` |
| Binding reaktif headless (form/table/overlay) | `runtime-{react,vue3,vue2}.ts`, `runtime-vue-shared.ts` |
| Aturan yang harus bertahan saat `komerce sync` | `src/knowledge.json` → `components["<Name>"].rules` |
| Nilai demo preview docs | `packages/docs-content/demos/*` (data & showcase), `src/examples/<Name>Example.lite.tsx` (compound) |
| Panduan docs tulisan tangan | `packages/docs-content/guides/guide/*.md`, `packages/docs-content/guides/core/*.md` |

**Tier 1 `core-*.ts`**: satu sumber kebenaran di `packages/mitosis-compiler/src/core-*.ts` (di-emit modular sebagai `core-*.js` + barrel tipis `utils.js` di `library/*/dist/`, sementara `src/components/utils.ts` dihasilkan otomatis untuk fallback IDE `.lite.tsx`). Modul core baru didaftarkan di `CORE_MODULE_FILES` (`utils-source.ts`) serta `utils-headless.ts`/`utils-chart.ts`.

## 2. Alur edit komponen secara interaktif

1. **Inspeksi**: `pnpm komerce inspect <Component>` membaca `var/extractions/latest.json` + `src/knowledge.json` dan menampilkan `familyFiles`, `knowledgeRules`/`globalRules`, dan `blueprint` (props kanonik, `baseTailwindClasses`, `hierarchy`, `variantDiffs.childOrder`, `stateStyles`). Ikuti 100% bentuk visual, urutan child, spacing, radius, dan warna semantik dari blueprint; jangan menebak.
2. **Edit bedah** (`.lite.tsx`): pertahankan helper `./utils` dan ARIA yang sudah ada. Untuk compound (`Table`, `Tabs`, `ToggleGroup`, `Stepper`, `Breadcrumb`, `Chart`, `Menu`) perbarui juga sub-komponen (`MenuItem`, dll.) dan `src/examples/<Name>Example.lite.tsx`. Preview harus mendemonstrasikan interaksi nyata (hover, click, toggle, tab aktif, step, seleksi baris).
3. **Simpan aturan** ringkas ke `src/knowledge.json` agar tidak ter-reset oleh `pnpm komerce sync`.
4. **Sinkronkan**: `pnpm komerce build [<Component>]` (tanpa LLM) mengompilasi `library/*` dan memvalidasi kontrak/metadata komponen.
5. **Regenerasi oleh LLM** (opsional): `pnpm komerce regen <Component> "<catatan>"`; dengan agy: `LLM_PROVIDER=agy AGY_MODEL=gemini-4-argon-high`. Catatan run ikut tersimpan sebagai rule di `knowledge.json` — hapus bila bukan aturan permanen.

## 3. Aturan authoring `.lite.tsx`

- Hanya `useDefaultProps`, `<Show>`, `<For>` dari `@builder.io/mitosis`. `useStore` hanya boleh di `src/examples/<Name>Example.lite.tsx`.
- **CSS-first & simple defaults**: hover, focus(-visible/-within), active, disabled, `group-*`/`peer-*`, `data-*`/`aria-*`, dan transisi memakai varian Tailwind, bukan state JS atau `onMouseEnter`/`onMouseLeave` yang hanya mengubah tampilan. Default presentational layer tetap sederhana; perilaku kompleks dikombinasikan *opt-in* lewat core/komposisi.
- **Variant `State` Figma** dipetakan: Hover/Focus/Pressed → CSS; Disabled/Error → prop boolean; Filled/Empty → turunan value; Open/Closed, On/Off, Active, Expanded → state controller dengan prop terkontrol opsional; nilai gabungan (`Active-Hover`) dipecah.
- Gunakan `cva(key, map, fallback)` dan `cn(...)` dari `./utils`, bukan duplikasi subtree JSX.
- `onInput` (bukan `onChange`) untuk `<input type="text|email|password|search|tel|url|number">` dan `<textarea>`.
- Callback menerima **maksimal 1 argumen** (object untuk >1 nilai); di Angular semua `on*` menjadi `@Output()`.
- `children`: jangan bercabang pada `props.children` (Angular `<ng-content>` tidak bisa mendeteksi slot kosong). Pengecualian `Tooltip`: `children` = elemen trigger, `text` = isi bubble `role="tooltip"`.
- Ikon: prop `icon`/`*Icon` berisi komponen (bukan elemen JSX); slot bernama dengan nama sama juga dihitung sebagai ikon oleh adapter.
- `href` selalu lewat `sanitizeHref` (memblok `javascript:`/`data:`).
- Prop yang diisi controller (bukan untuk consumer) ditandai `/** @internal */`: hilang dari host Vue/Angular, tabel docs, dan `.d.ts` React.

## 4. Kontrak controller (controlled / uncontrolled)

- Komponen yang mengimpor `bindControllerProps` dari `./utils` adalah controller-backed; spec dipilih berdasarkan nama `<camelName>Controller`.
- Prop yang **tidak `undefined`** = terkontrol (consumer pemiliknya); selain itu state internal. `default{Value,Open,Checked,Pressed}` mengisi state awal. Pindah terkontrol ↔ tak terkontrol memicu peringatan dev.
- Saat controller menutup/mengubah sesuatu, ia memanggil callback yang sesuai (`onOpenChange(false)`, `onValueChange(v)`), sehingga consumer yang mengontrol tetap sinkron.
- React mengikat controller langsung; target lain dikompilasi menjadi `<Name>View` + host publik (`controller-host.ts`, `host-{vue,svelte,angular}.ts`) yang memegang state, auto id, dispose saat unmount, dan meneruskan slot/listener (`@value-change` di Vue 2 dipetakan ke `onValueChange`).
- `bindControllerProps` menyimpan cache per instance: handler bereferensi stabil dan memanggil closure terbaru; jalur cepat hanya boleh memperbarui callback passthrough, **tidak pernah** handler controller.
- **Auditable core**: jaga transisi state dan cleanup side-effect tetap eksplisit di satu modul domain; jangan menambah AST-patching baru di compiler untuk side-effect DOM.
- Form native: komponen pilihan (DatePicker, TimePicker, InputDropdown, Checkbox, SwitchButton, InputOTP) mengirim nilai lewat `<input type="hidden" name>`.

## 5. Komponen terbuka & integrasi headless

- **Jangan mengunci** teks, label, hint, placeholder, ikon, atau perilaku. `label`, `hint`, `placeholder`, `errorMessage`, `heading`, `description`, `actionText`, `cancelLabel`, `confirmLabel`, `icon`, `leftIcon`, `rightIcon`, `leadingIcon`, `trailingIcon`, `children` wajib bisa diganti consumer lewat props/slot. Default teks di `./utils` hanya fallback netral.
- **Teks dinamis** bertipe `string | ((value) => string)`, bukan DSL placeholder (`hint="Jadwal: {date}"` dilarang). Berlaku antara lain untuk `hint`/`displayValue` DatePicker, `hint` Input*, `displayValue` InputDropdown, `fileCount` InputMultipleFileUpload, `label`/`hint`/`formatValue` Slider, `label` Progressbar, `targetLabel` MetricCardProgress, `formatTooltip`/`formatValue` Chart*.
- **Platform-first & props ortogonal**, bukan preset use-case atau kamus baru (`mode: 'single' | 'range' | 'month' | 'year'`, `editable`, `showTime`; bukan `type="date-of-birth-picker"`). Adopsi nama/kontrak standar HTML, DOM, Web API (`AbortSignal`, `Intl`), atau konvensi matang ekosistem yang bisa diintegrasikan sebelum membuat istilah prop/API baru.
- **Form** (`createFormController`): InputText, InputTextArea, InputDropdown, InputOTP, InputFileInput, InputFileDropZone, InputImageUploader, InputMultipleFileUpload, DatePicker, Checkbox, RadioButton, SwitchButton, Slider wajib plug-and-play dengan `{...form.bindField('name')}` (`id`, `name`, `value`, `required`, `disabled`, `error`, `errorMessage`, `validating`, `onValueChange`, `onBlur`). Vue 2 memakai `useForm` dari `@km-design-system/vue2/dist/runtime` (tanpa mixin).
- **Table** (`createTableController`): TableHeaderCell, TableCheckboxHeaderCell, TableBodyRow, TableCheckboxBodyCell, Pagination kompatibel dengan `bindHeaderSort`, `bindHeaderCheckbox`, `bindRow`, `bindRowCheckbox`, `bindPagination`, `bindSearch`.
- **Chart** (9 komponen `Chart*`): dukung `formatTooltip(ctx)`, `formatValue(value)`, dan `tooltip` per titik.

## 6. Aksesibilitas (WAI-ARIA APG)

- Jangan beri default `ariaLabel` non-kosong pada komponen yang merender `children` (Checkbox, RadioButton, SwitchButton, Toggle): `ariaLabel: ''` + `aria-label={props.ariaLabel || undefined}`. Teks yang terlihat harus termasuk dalam nama aksesibel.
- `aria-checked="mixed"` tidak boleh di checkbox native; pakai `<button role="checkbox">`.
- Roving focus `handleGroupKeyDown` untuk `role="tablist"`/`role="group"`; `Escape` menutup overlay (Dialog, Toast, Tooltip, InputDropdown, DatePicker) dan fokus kembali ke trigger.
- Tooltip `focusable` default `false` (trigger interaktif memegang fokus); set `true` hanya untuk trigger non-interaktif.
- Verifikasi keyboard dengan input **asli** (CDP `Input.dispatchKeyEvent`, Enter dengan `text: "\r"`); `dispatchEvent` sintetis tidak menangkap bug `preventDefault` atau render ulang di tengah propagasi.

## 7. File hasil generate (jangan diedit tangan)

| File | Dibangkitkan oleh |
|---|---|
| `library/{tokens,react,vue3,svelte,vue2,angular}` | `make compile` |
| `apps/docs-{react,vue3,vue2,svelte,angular}/dist` | `make docs-build` |
| `src/components/utils.ts` | salinan fallback dari `getUtilsSource()` (gabungan modul core) |
| `scripts/size-budget.json` | `node scripts/size-budget.mjs --update`, hanya dengan alasan tertulis di commit |

## 8. Gate & bukti selesai

| Perintah | Isi |
|---|---|
| `make check` | build, typecheck, seluruh test, size budget |
| `make audit` | `make docs-build` + axe-core (`scripts/a11y-audit.mjs`) di headless Chrome untuk 5 target; gagal pada temuan serious/critical (`color-contrast` report-only). `ARGS="--components A,B"` untuk mempersempit |
| `make docs-build` | wajib setelah mengubah `packages/docs-content` atau `apps/docs-*` |

Laporan selesai mencantumkan: test gagal di kode lama → lulus, hasil `make check` dan `make audit`, dan untuk perubahan interaksi, verifikasi di browser pada 5 target.

## 9. Standar dokumentasi (`packages/docs-content` & `apps/docs-*`)

1. **Audit dulu**: benchmark pola library modern (shadcn/ui, Ark UI, Mantine) dan verifikasi setiap simbol/signature dari `packages/mitosis-compiler/src/core-*.ts`; jangan menulis API fiktif.
2. **Consumer-first**: `guides/guide/getting-started.md` menjawab instalasi `@km-design-system/*`, `@km-design-system/tokens`, Tailwind v4, dan dark mode; detail pipeline (`overview`, `architecture`, `figma-plugin`, `api-reference`) berada di grup *Pipeline & Arsitektur* pada `apps/docs-serve/server.mjs`.
3. **Headless berdampingan dengan komponennya** dengan model 3 level: komponen siap pakai → komponen + `bind*` → UI kustom penuh dari state headless.
4. **Contoh sesuai level**: halaman `packages/docs-content/guides/core/headless-*.md` memanggil engine/controller sungguhan dan merender UI kustom di 5 framework (bukan `<ChartBar />` biasa), memuat tabel "Kapan pakai komponen vs headless", dan cross-link dua arah.

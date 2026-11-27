# Quick Start (Consumer Guide)

Panduan ini menjelaskan cara memasang dan menggunakan paket `@komerce-design/*` serta token desainnya di aplikasi **React**, **Vue 3**, **Svelte**, **Vue 2**, maupun **Angular**.

---

## 1. Instalasi Paket (GitLab Self-Hosted Registry)

Seluruh paket `@komerce-design/*` dipublikasikan ke **GitLab npm Package Registry** internal Komerce (`gitlab.komerce.id`, project `frontend/komerce-design-component`).

### A. Konfigurasi `.npmrc`

Tambahkan konfigurasi registry untuk scope `@komerce-design` di file `.npmrc` pada root proyek aplikasi Anda (ganti `<PROJECT_ID>` dengan ID project GitLab `frontend/komerce-design-component` dan set environment variable `GITLAB_NPM_TOKEN` dengan Deploy Token / Personal Access Token yang memiliki scope `read_package_registry`):

```ini
@komerce-design:registry=https://gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/
//gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/:_authToken=${GITLAB_NPM_TOKEN}
```

::: warning Jangan Commit Token ke Git
Selalu gunakan placeholder `${GITLAB_NPM_TOKEN}` di `.npmrc` (dan simpan nilai token di `.env` lokal atau CI/CD Variable). Jangan menuliskan token asli langsung ke dalam repositori.
:::

### B. Pasang Paket Sesuai Framework

::: code-group

```bash [React]
pnpm add @komerce-design/react
```

```bash [Vue 3]
pnpm add @komerce-design/vue3
```

```bash [Svelte]
pnpm add @komerce-design/svelte
```

```bash [Vue 2]
pnpm add @komerce-design/vue2
```

```bash [Angular]
pnpm add @komerce-design/angular
```

:::

### C. Jalur Rilis (`latest` vs `dev`)

- **Stabil (`latest`)**: `pnpm add @komerce-design/<fw>` — cocok untuk produksi (dipublikasikan dari tag rilis `v*` pada branch `main`).
- **Pengembangan (`dev`)**: `pnpm add @komerce-design/<fw>@dev` — versi `*-dev.<short-sha>` dari branch `development` untuk uji coba fitur terbaru.
- **Tokens opsional**: tambahkan `@komerce-design/tokens` hanya jika markup aplikasi Anda sendiri ikut memakai CSS utility/token DS.

---

## 2. Setup Stylesheet Mandiri (`styles.css`) & Design Tokens

Setiap paket `@komerce-design/<fw>` menyertakan stylesheet terkompilasi mandiri (**Self-Contained CSS Contract V0**) dengan prefiks `kd:`, satuan `px` murni (`0 rem`), serta scoped reset `[data-kd]` (spesifisitas `0,1,0`). Konsumen **tidak** perlu memasang Tailwind CSS, menulis aturan reset, atau membungkus komponen.

### A. Satu Import Stylesheet (Zero Setup)

Impor `@komerce-design/<fw>/styles.css` satu kali di entrypoint aplikasi Anda:

```ts
// Satu baris untuk seluruh komponen (React, Vue 3, Svelte, Vue 2, Angular)
import '@komerce-design/react/styles.css';
// Opsional: muat aturan @font-face Plus Jakarta Sans (styles.css tidak memuat webfont eksternal)
import '@komerce-design/react/fonts.css';
```

- **`@komerce-design/<fw>/styles.css`**: Bundle CSS mandiri tanpa `@layer` (*unlayered*) sehingga bekerja di host lama (Bootstrap 4, Tailwind v2/v3, global CSS reset, `html { font-size: 14px }`) tanpa kebocoran style.
- **`@komerce-design/<fw>/styles.layer.css`**: Varian terbungkus `@layer komerce` bagi aplikasi modern yang mengatur urutan cascade melalui `@layer`.
- **`@komerce-design/<fw>/fonts.css`**: Deklarasi `@font-face` opsional untuk `Plus Jakarta Sans` (`font-display: swap`). `styles.css` sendiri tidak memuat font dari jaringan eksternal.
- **Kustomisasi `className`**: Karena seluruh utility class internal menggunakan prefiks `kd:` dan di-merge menggunakan `cn()` (`extendTailwindMerge({ prefix: 'kd' })`), override melalui prop `className` / `class` wajib menggunakan prefiks `kd:` (misal `className="kd:w-full kd:mt-4 kd:rounded-full"`).

### B. Integrasi Lanjutan dengan Tailwind CSS v4 & `@komerce-design/tokens`

Jika aplikasi Anda sendiri menggunakan Tailwind CSS v4 dan ingin memakai token semantik Komerce Design System di kode aplikasi Anda:

```css
/* src/styles/main.css */
@import "tailwindcss";
@import "@komerce-design/tokens/tokens.css";
@import "@komerce-design/tokens/theme.css";
@import "@komerce-design/react/styles.css";
```

- **`tokens.css`**: Mendefinisikan variabel semantik Light Mode (`:root`) dan Dark Mode (`.dark`) hasil ekstraksi langsung dari Figma.
- **`theme.css`**: Mendaftarkan blok `@theme` untuk Tailwind CSS v4.

### C. Mengaktifkan Dark Mode

Cukup tambahkan class `dark` pada elemen `<html>` atau container root aplikasi Anda. Seluruh komponen dan chart akan otomatis beralih ke palet Dark Mode tanpa konfigurasi tambahan:

```ts
document.documentElement.classList.toggle('dark');
```

### D. Pakai bersama shadcn/ui

Token Komerce Design System yang berpotensi bentrok dengan variabel bawaan **shadcn/ui** maupun skala radius **Tailwind CSS v4** telah di-*namespace* menggunakan prefiks `kd-`:

- **Border Radius**: Skala radius Figma (`xs`, `sm`, `md`, `lg`, `xl`, `2xl`) diekspor sebagai `--radius-kd-<step>` dengan utility class `rounded-kd-xs` hingga `rounded-kd-2xl` (`rounded-none` dan `rounded-full` memakai bawaan Tailwind secara langsung).
- **Warna Semantik**: Nama token yang termasuk dalam set *reserved* shadcn/ui (seperti `primary-foreground`, `secondary-foreground`, `destructive-foreground`, `background`, `foreground`, `card`, `popover`, `muted`, `accent`, `border`, `input`, `ring`, `chart-1..5`, `sidebar-*`) diekspor sebagai `--color-kd-<name>` dengan utility class `*-kd-*` (misal `text-kd-primary-foreground`, `text-kd-secondary-foreground`, `text-kd-destructive-foreground`).

Dengan pemisahan namespace ini, stylesheet `@komerce-design/tokens` dan tema `shadcn/ui` dapat di-import bersamaan dalam **urutan apa pun** tanpa saling menimpa:

```css
/* Urutan import bebas — tidak ada bentrokan variabel CSS */
@import "tailwindcss";
@import "./shadcn-theme.css";
@import "@komerce-design/tokens/tokens.css";
@import "@komerce-design/tokens/theme.css";
```

---

## 3. Memilih Cara Penggunaan (3 Level Progresif)

Komerce Design System dirancang agar Anda tidak terkunci pada satu tingkat abstraksi:

| Level | Kapan Dipakai | Contoh |
| :--- | :--- | :--- |
| **1. Komponen UI Siap Pakai** | Kebutuhan standar dengan layout dan styling Komerce Design System. | `<Button>`, `<InputText>`, `<Table>`, `<ChartBar>` |
| **2. Komponen + Headless Controller** | Ingin manajemen state terpusat (validasi form async, sorting/pagination tabel, toast queue) dengan integrasi `bind*` plug-and-play. | [`createFormController`](/guides/headless-form), [`createTableController`](/guides/headless-table), [`createOverlayController`](/guides/headless-primitives) |
| **3. Full Custom UI (Headless Engine)** | Ingin kontrol 100% atas markup/SVG/DOM sendiri sambil tetap memakai kalkulasi matematika, skala, atau ARIA dari design system. | [`getChart*State` & SVG Scales](/guides/headless-chart), [`parseDateInput` & `createDialogState`](/guides/headless-primitives) |

---

## 4. Contoh Pertama di 5 Framework

::: code-group

```tsx [React]
import { Button, Badge } from '@komerce-design/react';

export function App() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 24 }}>
      <Button variant="primary" onClick={() => console.log('Clicked!')}>
        Simpan Perubahan
      </Button>
      <Badge variant="success">Aktif</Badge>
    </div>
  );
}
```

```vue [Vue 3]
<script setup lang="ts">
import { Button, Badge } from '@komerce-design/vue3';
</script>

<template>
  <div style="display: flex; align-items: center; gap: 12px; padding: 24px">
    <Button variant="primary" @click="console.log('Clicked!')">
      Simpan Perubahan
    </Button>
    <Badge variant="success">Aktif</Badge>
  </div>
</template>
```

```svelte [Svelte 5]
<script lang="ts">
  import { Button, Badge } from '@komerce-design/svelte';
</script>

<div style="display: flex; align-items: center; gap: 12px; padding: 24px">
  <Button variant="primary" onClick={() => console.log('Clicked!')}>
    Simpan Perubahan
  </Button>
  <Badge variant="success">Aktif</Badge>
</div>
```

```vue [Vue 2]
<script>
import { Button, Badge } from '@komerce-design/vue2';

export default {
  components: { Button, Badge },
  methods: {
    handleClick() {
      console.log('Clicked!');
    },
  },
};
</script>

<template>
  <div style="display: flex; align-items: center; gap: 12px; padding: 24px">
    <Button variant="primary" :on-click="handleClick">Simpan Perubahan</Button>
    <Badge variant="success">Aktif</Badge>
  </div>
</template>
```

```ts [Angular]
import { Component, NgModule } from '@angular/core';
import { ButtonModule, BadgeModule } from '@komerce-design/angular';

@Component({
  selector: 'app-root',
  template: `
    <div style="display: flex; align-items: center; gap: 12px; padding: 24px">
      <kd-button variant="primary" (onClick)="handleClick()">Simpan Perubahan</kd-button>
      <kd-badge variant="success">Aktif</kd-badge>
    </div>
  `,
})
export class AppComponent {
  handleClick() {
    console.log('Clicked!');
  }
}

@NgModule({
  declarations: [AppComponent],
  imports: [ButtonModule, BadgeModule],
})
export class AppModule {}
```

:::

### Cheat-Sheet Event & Slot per Framework

| Framework | Event Klik (`Button`) | Event Nilai (`InputText`, `DatePicker`, dll.) | Named Slot (mis. `prefix`, `suffix`, `marker`) |
| :--- | :--- | :--- | :--- |
| **React 19** | `onClick={fn}` | `onValueChange={fn}` | Prop JSX (`prefix={<span>Rp</span>}`) |
| **Vue 3** | `@click="fn"` atau `:on-click="fn"` | `@value-change="fn"` | `#prefix`, `#suffix` |
| **Vue 2.7** | `:on-click="fn"` (prop callback) | `@value-change="fn"` | `slot="prefix"` / `#prefix` |
| **Svelte 5** | `onClick={fn}` (prop callback) | `onValueChange={fn}` | `slot="prefix"` / snippet |
| **Angular 14** | `(onClick)="fn()"` | `(onValueChange)="fn($event)"` | `slot="prefix"` |

---

## Langkah Berikutnya

- Jelajahi [Design Tokens Explorer](/guides/tokens) untuk melihat semua warna semantik, sub-brand, tipografi, dan shadow.
- Pilih framework Anda di [Halaman Utama Dokumentasi](/) atau langsung buka [Katalog Komponen React](/react/) untuk mencoba semua komponen secara interaktif.
- Pelajari [Form Validation (`createFormController`)](/guides/headless-form), [Data Table (`createTableController`)](/guides/headless-table), dan [Headless Chart Engine](/guides/headless-chart) untuk skenario aplikasi kompleks.

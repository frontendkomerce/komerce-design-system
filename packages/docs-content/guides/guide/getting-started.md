# Panduan Mulai & Instalasi

Pasang dan gunakan komponen `@komerce-design/*` di aplikasi **React**, **Vue 3**, **Svelte 5**, **Vue 2**, maupun **Angular** dalam 3 langkah:

1. **Siapkan Token & `.npmrc`** — agar `pnpm`/`npm` bisa mengunduh paket dari GitLab Registry internal Komerce.
2. **Install Paket & Import `styles.css`** — cukup satu paket framework dan satu baris import CSS (tanpa perlu setup Tailwind).
3. **Pakai Komponen** — langsung gunakan komponen UI, atau gabungkan dengan headless controller untuk form, tabel, dan chart.

---

## 1. Siapkan Token & `.npmrc`

Paket `@komerce-design/*` dipublikasikan ke **GitLab Package Registry internal** (`gitlab.komerce.id`), bukan ke `npmjs.org` publik. Karena itu, `pnpm`/`npm` perlu tahu alamat registry dan token aksesnya.

### A. Cara Mendapatkan `GITLAB_NPM_TOKEN`

Pilih cara sesuai lingkungan Anda:

::: code-group

```text [Laptop / Lokal (Personal Access Token)]
1. Login ke https://gitlab.komerce.id
2. Klik avatar profil Anda -> Preferences (atau Edit profile)
3. Buka menu Access Tokens di sidebar kiri -> klik "Add new token"
4. Isi Token name (mis. "komerce-design-npm") & Expiration date
5. Pada bagian Select scopes, centang: read_package_registry
6. Klik "Create personal access token" dan salin token Anda (glpat-...)
```

```text [CI/CD / Server Build (Deploy Token)]
1. Buka group/project di https://gitlab.komerce.id -> Settings -> Repository
2. Expand bagian "Deploy tokens" -> klik "Add token"
3. Isi nama token & centang scope: read_package_registry
4. Simpan nilai token ke CI/CD Variables dengan key: GITLAB_NPM_TOKEN
   (Jika build berjalan di GitLab CI pada group yang sama, CI_JOB_TOKEN juga dapat digunakan)
```

:::

### B. Konfigurasi `.npmrc`

Ganti `<PROJECT_ID>` dengan ID project `frontend/komerce-design-component` di GitLab, lalu pilih salah satu cara di bawah:

::: code-group

```ini [Di Root Proyek (.npmrc)]
# Aman untuk di-commit ke repo tim (token dibaca dari environment variable)
@komerce-design:registry=https://gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/
//gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/:_authToken=${GITLAB_NPM_TOKEN}
```

```bash [Set Token di Terminal / ~/.zshrc]
# Jalankan di terminal sebelum `pnpm add`, atau simpan permanen di ~/.zshrc / ~/.bashrc
export GITLAB_NPM_TOKEN="glpat-xxxxxxxxxxxxxxxxxxxx"
```

```ini [Sekali di Laptop (~/.npmrc)]
# Alternatif praktis: simpan langsung di ~/.npmrc agar berlaku untuk semua proyek lokal
@komerce-design:registry=https://gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/
//gitlab.komerce.id/api/v4/projects/<PROJECT_ID>/packages/npm/:_authToken=glpat-xxxxxxxxxxxxxxxxxxxx
```

:::

::: warning Jangan Commit Token Asli ke Git
Jika memakai `.npmrc` di dalam folder proyek, **selalu** gunakan placeholder `${GITLAB_NPM_TOKEN}` — jangan menuliskan nilai `glpat-...` secara langsung di file yang ter-commit.
:::

---

## 2. Install Paket & Import Stylesheet

### A. Pasang Paket Sesuai Framework

::: code-group

```bash [React]
pnpm add @komerce-design/react
```

```bash [Vue 3]
pnpm add @komerce-design/vue3
```

```bash [Svelte 5]
pnpm add @komerce-design/svelte
```

```bash [Vue 2]
pnpm add @komerce-design/vue2
```

```bash [Angular]
pnpm add @komerce-design/angular
```

:::

- **Versi stabil (`latest`)**: `pnpm add @komerce-design/<fw>` — untuk produksi.
- **Versi uji coba (`dev`)**: `pnpm add @komerce-design/<fw>@dev` — build terbaru dari branch `development`.

### B. Import CSS (Zero Setup)

Cukup import `styles.css` satu kali di entrypoint aplikasi Anda (`main.tsx`, `main.ts`, atau `styles.css`). Anda **tidak perlu** menginstal Tailwind CSS atau menulis CSS reset.

```ts
// Wajib: style seluruh komponen + token warna Light/Dark mode
import '@komerce-design/react/styles.css';

// Opsional: muat font Plus Jakarta Sans (styles.css tidak memuat webfont eksternal)
import '@komerce-design/react/fonts.css';
```

::: tip Varian `styles.layer.css` & Override `className`
- Jika aplikasi Anda sudah memakai Tailwind v4 dan mengatur urutan cascade dengan `@layer`, gunakan `@komerce-design/<fw>/styles.layer.css` (terbungkus `@layer komerce`).
- Semua utility class internal memakai prefix `kd:`. Jika ingin menambah/mengganti style lewat prop `className` / `class`, gunakan prefix `kd:` (contoh: `className="kd:w-full kd:mt-4"`).
:::

---

## 3. Contoh Pertama di 5 Framework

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

## 4. Dark Mode, Tokens & Integrasi Tailwind / shadcn/ui

### A. Mengaktifkan Dark Mode

Tambahkan class `dark` pada elemen `<html>` atau container root aplikasi Anda. Seluruh komponen dan chart akan otomatis beralih ke palet Dark Mode:

```ts
document.documentElement.classList.toggle('dark');
```

### B. Pakai Token di Markup Sendiri atau Bersama `shadcn/ui`

Jika Anda hanya memakai komponen `@komerce-design/<fw>`, bagian ini **opsional**. Namun jika markup HTML/JSX aplikasi Anda sendiri ingin memakai warna, tipografi, atau radius Komerce (lewat Tailwind v4), pasang `@komerce-design/tokens` lalu import:

```css
/* src/styles/main.css — urutan bebas, aman bersama shadcn/ui */
@import "tailwindcss";
@import "./shadcn-theme.css";
@import "@komerce-design/tokens/tokens.css";
@import "@komerce-design/tokens/theme.css";
@import "@komerce-design/react/styles.css";
```

Token yang berpotensi bentrok dengan `shadcn/ui` atau skala radius Tailwind v4 sudah memakai namespace `kd-` (`--radius-kd-md`, `--color-kd-primary-foreground`). Lihat detail lengkapnya di [Design Tokens Explorer](/guides/tokens).

---

## 5. Memilih Level Penggunaan

| Level | Kapan Dipakai | Contoh |
| :--- | :--- | :--- |
| **1. Komponen UI Siap Pakai** | Kebutuhan standar dengan layout dan styling Komerce Design System. | `<Button>`, `<InputText>`, `<Table>`, `<ChartBar>` |
| **2. Komponen + Headless Controller** | Ingin manajemen state terpusat (validasi form async, sorting/pagination tabel, toast queue) dengan integrasi `bind*` plug-and-play. | [`createFormController`](/guides/headless-form), [`createTableController`](/guides/headless-table), [`createOverlayController`](/guides/headless-primitives) |
| **3. Full Custom UI (Headless Engine)** | Ingin kontrol 100% atas markup/SVG/DOM sendiri sambil tetap memakai kalkulasi matematika, skala, atau ARIA dari design system. | [`getChart*State` & SVG Scales](/guides/headless-chart), [`parseDateInput` & `createDialogState`](/guides/headless-primitives) |

---

## Langkah Berikutnya

- Jelajahi [Design Tokens Explorer](/guides/tokens) untuk menyalin token warna semantik, sub-brand, tipografi, dan shadow.
- Pilih framework Anda di [Halaman Utama Dokumentasi](/) atau langsung buka [Katalog Komponen React](/react/) untuk mencoba semua komponen secara interaktif.
- Pelajari [Form Validation (`createFormController`)](/guides/headless-form), [Data Table (`createTableController`)](/guides/headless-table), dan [Headless Chart Engine](/guides/headless-chart) untuk skenario aplikasi kompleks.

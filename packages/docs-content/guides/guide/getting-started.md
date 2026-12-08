# Panduan Mulai & Instalasi

Pasang dan gunakan komponen `@km-design-system/*` di aplikasi **React**, **Vue 3**, **Svelte 5**, **Vue 2**, maupun **Angular** dalam 2 langkah:

1. **Install Paket & Import `styles.css`** — cukup satu paket framework dan satu baris import CSS (tanpa perlu setup Tailwind). Paket dipublikasikan di `npmjs.com`, jadi tidak perlu token atau `.npmrc`.
2. **Pakai Komponen** — langsung gunakan komponen UI, atau gabungkan dengan headless controller untuk form, tabel, dan chart.

---

## 1. Install Paket & Import Stylesheet

### A. Pasang Paket Sesuai Framework

::: code-group

```bash [React]
pnpm add @km-design-system/react
```

```bash [Vue 3]
pnpm add @km-design-system/vue3
```

```bash [Svelte 5]
pnpm add @km-design-system/svelte
```

```bash [Vue 2]
pnpm add @km-design-system/vue2
```

```bash [Angular]
pnpm add @km-design-system/angular
```

:::

- **Versi stabil (`latest`)**: `pnpm add @km-design-system/<fw>` — untuk produksi.
- **Versi uji coba (`dev`)**: `pnpm add @km-design-system/<fw>@dev` — build terbaru dari branch `development`.

### B. Import CSS (Zero Setup)

Cukup import `styles.css` satu kali di entrypoint aplikasi Anda (`main.tsx`, `main.ts`, atau `styles.css`). Anda **tidak perlu** menginstal Tailwind CSS atau menulis CSS reset.

```ts
// Wajib: style seluruh komponen + token warna Light/Dark mode
import '@km-design-system/react/styles.css';

// Opsional: muat font Plus Jakarta Sans (styles.css tidak memuat webfont eksternal)
import '@km-design-system/react/fonts.css';
```

::: tip Varian `styles.layer.css` & Override `className`
- Jika aplikasi Anda sudah memakai Tailwind v4 dan mengatur urutan cascade dengan `@layer`, gunakan `@km-design-system/<fw>/styles.layer.css` (terbungkus `@layer komerce`).
- Semua utility class internal memakai prefix `kd:`. Jika ingin menambah/mengganti style lewat prop `className` / `class`, gunakan prefix `kd:` (contoh: `className="kd:w-full kd:mt-4"`).
:::

---

## 2. Contoh Pertama di 5 Framework

::: code-group

```tsx [React]
import { Button, Badge } from '@km-design-system/react';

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
import { Button, Badge } from '@km-design-system/vue3';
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
  import { Button, Badge } from '@km-design-system/svelte';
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
import { Button, Badge } from '@km-design-system/vue2';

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
    <Button variant="primary" @click="handleClick">Simpan Perubahan</Button>
    <Badge variant="success">Aktif</Badge>
  </div>
</template>
```

```ts [Angular]
import { Component, NgModule } from '@angular/core';
import { ButtonModule, BadgeModule } from '@km-design-system/angular';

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
| **Vue 3** | `@click="fn"` atau `@click="fn"` | `@value-change="fn"` | `#prefix`, `#suffix` |
| **Vue 2.7** | `@click="fn"` (prop callback) | `@value-change="fn"` | `slot="prefix"` / `#prefix` |
| **Svelte 5** | `onClick={fn}` (prop callback) | `onValueChange={fn}` | `slot="prefix"` / snippet |
| **Angular 14** | `(onClick)="fn()"` | `(onValueChange)="fn($event)"` | `slot="prefix"` |

---

## 3. Dark Mode, Tokens & Integrasi Tailwind / shadcn/ui

### A. Mengaktifkan Dark Mode

Tambahkan class `dark` pada elemen `<html>` atau container root aplikasi Anda. Seluruh komponen dan chart akan otomatis beralih ke palet Dark Mode:

```ts
document.documentElement.classList.toggle('dark');
```

### B. Pakai Token di Markup Sendiri atau Bersama `shadcn/ui`

Jika Anda hanya memakai komponen `@km-design-system/<fw>`, bagian ini **opsional**. Namun jika markup HTML/JSX aplikasi Anda sendiri ingin memakai warna, tipografi, atau radius Komerce (lewat Tailwind v4), pasang `@km-design-system/tokens` lalu import:

```css
/* src/styles/main.css — urutan bebas, aman bersama shadcn/ui */
@import "tailwindcss";
@import "./shadcn-theme.css";
@import "@km-design-system/tokens/tokens.css";
@import "@km-design-system/tokens/theme.css";
@import "@km-design-system/react/styles.css";
```

Token yang berpotensi bentrok dengan `shadcn/ui` atau skala radius Tailwind v4 sudah memakai namespace `kd-` (`--radius-kd-md`, `--color-kd-primary-foreground`). Lihat detail lengkapnya di [Design Tokens Explorer](/guides/tokens).

---

## 4. Memilih Level Penggunaan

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

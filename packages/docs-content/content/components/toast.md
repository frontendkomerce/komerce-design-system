---
title: Toast
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
order: 2
---

# Toast (Notifikasi Mengambang)

Komponen `Toaster` dan fungsi imperatif `toast()` (serta primitif `Toast` dan `ToastViewport`) menampilkan tumpukan notifikasi singkat di sudut *viewport* browser dengan dukungan *drag-to-dismiss*, *expand* saat hover/fokus/`Alt+T`, dan penutupan otomatis.

## Mulai Cepat

Pasang `<Toaster />` satu kali di root aplikasi, lalu panggil `toast()` atau `toast.success()` / `toast.info()` / `toast.warning()` / `toast.error()` dari mana saja:

```tsx
import { Button, Toaster, toast } from '@km-design-system/react';

export function App() {
  return (
    <>
      <Button
        variant="primary"
        onClick={() =>
          toast.success('Perubahan disimpan', {
            description: 'Pengaturan toko berhasil diperbarui.',
            duration: 5000,
          })
        }
      >
        Simpan
      </Button>
      <Toaster placement="top-right" closeButton />
    </>
  );
}
```

## Contoh

:::scenario{id="toast/basic" title="Notifikasi Mengambang (Toaster & toast)"}
Pasang `<Toaster />` satu kali di root aplikasi, lalu panggil `toast.success(...)`, `toast.info(...)`, `toast.warning(...)`, `toast.error(...)`, atau `toast.dismissAll()` dari mana saja tanpa perlu mengelola state manual.
:::

:::scenario{id="toast/variants" title="Varian Status"}
Gunakan prop `type` (`success`, `info`, `warning`, `error`) atau metode `toast[type]()` untuk membedakan tingkat kepentingan pesan.
:::

## Kustomisasi Label & Multi-Instance

- **Label Terbuka (i18n)**: `<Toaster />` mendukung `clearAllLabel` (default `'Clear all'`) dan `countLabel` (`string | ((count: number) => string)`, default `"{count} notifications"`) agar teks header saat tumpukan diperluas dapat disesuaikan sepenuhnya.
- **Timestamp Opt-In**: `createOverlayController({ defaultTimestamp })` memakai default `''` sehingga toast tidak menampilkan timestamp bawaan kecuali Anda memberikan `timestamp` per toast atau `defaultTimestamp` (string/fungsi) pada controller.
- **Isolasi Drag Per-Instance**: `<Toast />` melaporkan status drag secara eksplisit melalui `onDragStateChange(dragging)` ke `<Toaster />` induknya sehingga beberapa instance `<Toaster />` tidak saling mengunci saat toast di-drag.

## Referensi API

::api{component="Toaster"}

::api{component="Toast"}

::api{component="ToastViewport"}

| Fungsi (`toast.*`) | Signature | Deskripsi |
| :--- | :--- | :--- |
| `toast(title, options?)` | `(title: string, opts?: ToastOptions) => string` | Menampilkan notifikasi baru dan mengembalikan ID toast. |
| `toast.success` / `info` / `warning` / `error` | `(title: string, opts?: ToastOptions) => string` | Shorthand untuk menampilkan toast dengan `type` status terkait. |
| `toast.dismiss(id?)` | `(id?: string) => void` | Menutup satu toast berdasarkan ID (atau toast terbaru jika kosong). |
| `toast.dismissAll()` | `() => void` | Menutup seluruh toast yang sedang tampil. |

## Aksesibilitas & Keyboard

::keyboard{component="toast"}

::status{component="toast"}

---
title: Dialog
family: Umpan Balik
apg: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
order: 1
---

# Dialog (Modal Composable & Konfirmasi)

Komponen `Dialog` menyediakan jendela modal general ala shadcn/ui yang mendukung komposisi bebas (`DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose`) maupun mode konfirmasi ringkas (`heading`, `description`, `showFooter`, `role="alertdialog"`). Seluruh perilaku modal — portal ke `document.body`, `inert` background, *scroll lock*, *focus trap*, restorasi fokus, *modal stack*, serta kontrol `closeOnBackdropClick`, `closeOnEscape`, dan `preventClose` — dikendalikan penuh oleh library.

## Contoh

:::scenario{id="dialog/basic" title="Composable Dialog (Custom Form)"}
Gunakan `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, dan `DialogClose` untuk merakit modal form atau konten kustom bebas. Atribut `aria-labelledby` dan `aria-describedby` otomatis terhubung ke `DialogTitle` dan `DialogDescription`, sementara `DialogClose` menutup modal lewat delegasi `[data-dialog-close]`.
:::

:::scenario{id="dialog/confirm" title="Mode Default & Konfirmasi"}
Untuk dialog konfirmasi cepat tanpa menyusun sub-komponen manual, gunakan prop `heading`, `description`, `showFooter={true}`, `role="alertdialog"`, dan `destructive` beserta callback `onConfirm` dan `onCancel`.
:::

:::scenario{id="dialog/dismiss" title="Kontrol Backdrop, Escape & Prevent Close"}
Atur perilaku penutupan modal menggunakan `closeOnBackdropClick` (default `true`), `closeOnEscape` (default `true`), `preventClose` (default `false`, memblokir seluruh pemicu tutup saat proses *submit* berjalan), atau cegah penutupan secara kondisional lewat `onInteractOutside` dan `onEscapeKeyDown` (`event.preventDefault()`).
:::

## Referensi API

::api{component="Dialog"}

::api{component="DialogHeader"}

::api{component="DialogTitle"}

::api{component="DialogDescription"}

::api{component="DialogFooter"}

::api{component="DialogClose"}

## Aksesibilitas & Keyboard

::keyboard{component="dialog"}

::status{component="dialog"}

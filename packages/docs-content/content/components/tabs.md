---
title: Tabs
family: Navigasi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
order: 2
---

# Tabs (Tab Navigasi)

Komponen `Tabs` bersama `TabItem` dan `TabPanel` mengorganisasi konten ke dalam panel bergantian yang mematuhi pola **WAI-ARIA Tabs APG** (`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby`, serta *roving `tabIndex`*).

## Contoh

:::scenario{id="tabs/basic" title="Tab & Panel (Roving Focus)"}
Klik tab atau gunakan tombol panah keyboard (`ArrowRight`, `ArrowLeft`, `Home`, `End`) saat fokus berada di dalam `role="tablist"`. Fokus dan seleksi aktif berpindah secara melingkar (*wrapping*) antar `TabItem`.
:::

:::scenario{id="tabs/disabled" title="Tab Nonaktif (Skip Saat Navigasi Panah) & Badge"}
Gunakan `disabled={true}` pada `TabItem` untuk mengunci tab tertentu (`aria-disabled="true"`), serta `showIcon={true}` dan `showNum={true}` (`num="12"`) untuk menampilkan indikator visual. Saat pengguna menekan `ArrowRight` atau `ArrowLeft`, `handleGroupKeyDown` otomatis **melewati tab yang `disabled`** dan melompat ke tab aktif berikutnya.
:::

:::scenario{id="tabs/headless-state" title="Controlled Headless Tabs (createTabsState)"}
Untuk merakit antarmuka tab kustom atau mengendalikan tab aktif secara terprogram dari tombol eksternal, gunakan primitif headless `createTabsState({ tabs, activeId, onSelect })` yang menyediakan `getTabListProps()`, `getTabTriggerProps(id)`, dan `getTabPanelProps(id)` lengkap dengan sinkronisasi ARIA dan roving focus `handleRovingFocus`.
:::

## Referensi API

::api{component="Tabs"}

| Komponen / Fungsi | Prop / Method | Tipe | Deskripsi |
| :--- | :--- | :--- | :--- |
| `TabItem` | `id` / `controls` | `string` | ID elemen `role="tab"` dan ID `TabPanel` yang dikontrol (`aria-controls`). |
| `TabItem` | `active` / `disabled` | `boolean` | Menandai tab terpilih (`aria-selected="true"`, `tabIndex={0}`) atau menonaktifkan tab (`disabled`, dilewati oleh roving focus). |
| `TabItem` | `showIcon` / `icon` | `boolean` / `Slot` | Menampilkan ikon bawaan atau slot ikon kustom di sebelah kiri label tab. |
| `TabItem` | `showNum` / `num` | `boolean` / `string` | Menampilkan badge penghitung (`num`) di sebelah kanan label tab. |
| `TabPanel` | `id` / `labelledBy` / `active` | `string` / `boolean` | Elemen `role="tabpanel"` dengan `aria-labelledby`, `tabIndex={0}`, dan `hidden={!active}`. |
| `createTabsState` | `getTabListProps()` | `() => { role: 'tablist', onKeyDown }` | Menghasilkan atribut kontainer tablist beserta handler roving focus keyboard. |
| `createTabsState` | `getTabTriggerProps(id)` | `(id: string) => TabTriggerProps` | Menghasilkan `role="tab"`, `id`, `aria-selected`, `aria-controls`, `tabIndex`, dan `onClick`. |
| `createTabsState` | `getTabPanelProps(id)` | `(id: string) => TabPanelProps` | Menghasilkan `role="tabpanel"`, `id`, `aria-labelledby`, `tabIndex: 0`, dan `hidden`. |

## Aksesibilitas & Keyboard

::keyboard{component="tabs"}

::status{component="tabs"}

---
title: MenuItem
family: Navigasi
apg:
order: 5
---

# MenuItem (Item Menu Navigasi)

Keluarga komponen navigasi komposabel ala shadcn/ui (`Menu`, `MenuItem`, `MenuButton`, `MenuBadge`, `MenuAction`, `MenuSub`, `MenuSubItem`, `MenuSubButton`) yang menyatukan menu utama dan item submenu. Mendukung orientasi `vertical` & `horizontal` (`layout="dropdown"`), ikon dan lencana di semua level, nesting rekursif 3+ level, serta link `href` (`sanitizeHref`).

## Contoh

:::scenario{id="menu-item/basic" title="Ringkas, Varian Primary/Muted, Disclosure, & Indikator Parent Aktif"}
Gunakan `variant="primary"` untuk sorotan menu utama atau `variant="muted"` untuk item sekunder, `hasSubmenu` dan `defaultExpanded`/`expanded` untuk submenu, serta `hasActiveChild` pada parent agar tetap menampilkan indikator halus (`data-active-child="true"`, tanpa `aria-current="page"`) ketika salah satu submenu sedang aktif — baik saat terbuka maupun dilipat.
:::

:::scenario{id="menu-item/composable" title="Komposabel 3+ Level dengan Ikon & Badge"}
Rangkai `Menu`, `MenuItem`, `MenuButton`, `MenuBadge`, `MenuAction`, `MenuSub`, `MenuSubItem`, dan `MenuSubButton` untuk menaruh ikon, badge, dan aksi sekunder di menu utama, submenu, hingga sub-submenu.
:::

:::scenario{id="menu-item/horizontal" title="Orientasi Horizontal & Dropdown Submenu"}
Atur `orientation="horizontal"` pada `Menu` dan `layout="dropdown"` pada `MenuSub` untuk bilah navigasi horizontal.
:::

## Referensi API

::api{component="MenuItem"}

::api{component="Menu"}

::api{component="MenuButton"}

::api{component="MenuBadge"}

::api{component="MenuAction"}

::api{component="MenuSub"}

::api{component="MenuSubItem"}

::api{component="MenuSubButton"}

## Aksesibilitas & Keyboard

::keyboard{component="menu-item"}

::status{component="menu-item"}

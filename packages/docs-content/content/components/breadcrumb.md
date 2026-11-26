---
title: Breadcrumb
family: Navigasi
apg: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
order: 1
---

# Breadcrumb (Jejak Navigasi)

Komponen `Breadcrumb` bersama `BreadcrumbItem` menampilkan hierarki halaman saat ini agar pengguna mudah kembali ke tingkat sebelumnya.

## 1. Pemakaian Dasar (`breadcrumb/basic`)

Tandai item halaman aktif dengan `current` dan `isLast` agar atribut `aria-current="page"` terpasang dengan benar.

::scenario{id="breadcrumb/basic" title="Pemakaian Dasar"}

## Referensi API

::api{component="Breadcrumb"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="breadcrumb"}

## Status Verifikasi E2E

::status{component="breadcrumb"}

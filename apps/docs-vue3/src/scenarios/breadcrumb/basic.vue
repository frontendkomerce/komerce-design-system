<script setup>
import { Breadcrumb, BreadcrumbItem } from '@komerce-design/vue3';
</script>

<template>
  <Breadcrumb aria-label="Jejak navigasi produk">
    <BreadcrumbItem href="#beranda">Beranda</BreadcrumbItem>
    <BreadcrumbItem href="#pesanan">Pesanan</BreadcrumbItem>
    <BreadcrumbItem :current="true" :is-last="true">Detail Pengiriman</BreadcrumbItem>
  </Breadcrumb>
</template>

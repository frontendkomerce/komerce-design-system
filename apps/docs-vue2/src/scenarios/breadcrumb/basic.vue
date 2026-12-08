<script>
import { Breadcrumb, BreadcrumbItem } from '@km-design-system/vue2';

export default {
  name: 'Vue2BreadcrumbBasicScenario',
  components: { Breadcrumb, BreadcrumbItem },
};
</script>

<template>
  <Breadcrumb aria-label="Jejak navigasi produk">
    <BreadcrumbItem href="#beranda">Beranda</BreadcrumbItem>
    <BreadcrumbItem href="#pesanan">Pesanan</BreadcrumbItem>
    <BreadcrumbItem :current="true" :is-last="true">Detail Pengiriman</BreadcrumbItem>
  </Breadcrumb>
</template>

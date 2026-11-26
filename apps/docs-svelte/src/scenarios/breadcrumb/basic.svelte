<script lang="ts">
  import { Breadcrumb, BreadcrumbItem } from '@komerce-design/svelte';
</script>

<Breadcrumb ariaLabel="Jejak navigasi produk">
  <BreadcrumbItem href="#beranda">Beranda</BreadcrumbItem>
  <BreadcrumbItem href="#pesanan">Pesanan</BreadcrumbItem>
  <BreadcrumbItem current isLast>Detail Pengiriman</BreadcrumbItem>
</Breadcrumb>

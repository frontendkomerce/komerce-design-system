import React from 'react';
import { Breadcrumb, BreadcrumbItem } from '@km-design-system/react';

export default function ReactBreadcrumbBasicScenario() {
  return (
    <Breadcrumb ariaLabel="Jejak navigasi produk">
      <BreadcrumbItem href="#beranda">Beranda</BreadcrumbItem>
      <BreadcrumbItem href="#pesanan">Pesanan</BreadcrumbItem>
      <BreadcrumbItem current isLast>Detail Pengiriman</BreadcrumbItem>
    </Breadcrumb>
  );
}

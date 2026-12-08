import { Component } from '@angular/core';
import { BreadcrumbItemModule, BreadcrumbModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-breadcrumb-basic',
  standalone: true,
  imports: [BreadcrumbModule, BreadcrumbItemModule],
  template: `
    <kd-breadcrumb ariaLabel="Jejak navigasi produk">
      <kd-breadcrumb-item href="#beranda">Beranda</kd-breadcrumb-item>
      <kd-breadcrumb-item href="#pesanan">Pesanan</kd-breadcrumb-item>
      <kd-breadcrumb-item [current]="true" [isLast]="true">Detail Pengiriman</kd-breadcrumb-item>
    </kd-breadcrumb>
  `,
})
export class BreadcrumbBasicScenarioComponent {}
export default BreadcrumbBasicScenarioComponent;

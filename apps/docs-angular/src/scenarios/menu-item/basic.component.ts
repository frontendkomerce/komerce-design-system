import { Component } from '@angular/core';
import { IconPlaceholderModule, MenuItemModule, MenuModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-menu-item-basic',
  standalone: true,
  imports: [IconPlaceholderModule, MenuModule, MenuItemModule],
  template: `
    <div class="kd:w-64 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
      <kd-menu ariaLabel="Navigasi utama">
        <kd-menu-item label="Dashboard" variant="primary" [active]="active === 'dashboard'" [showBadge]="true" badgeLabel="Baru" (onClick)="active = 'dashboard'">
          <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
        </kd-menu-item>
        <kd-menu-item label="Produk" variant="primary" [hasSubmenu]="true" [defaultExpanded]="true" [hasActiveChild]="active === 'list' || active === 'orders'" [showBadge]="true" badgeLabel="4">
          <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
          <kd-menu-item label="Daftar Produk" [active]="active === 'list'" (onClick)="active = 'list'"></kd-menu-item>
          <kd-menu-item label="Pesanan Link" href="#orders" [active]="active === 'orders'" (onClick)="active = 'orders'"></kd-menu-item>
        </kd-menu-item>
        <kd-menu-item label="Laporan Terkunci" [disabled]="true">
          <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
        </kd-menu-item>
      </kd-menu>
    </div>
  `,
})
export class MenuItemBasicScenarioComponent {
  active = 'dashboard';
}
export default MenuItemBasicScenarioComponent;

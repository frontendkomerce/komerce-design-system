import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  IconPlaceholderModule,
  MenuActionModule,
  MenuBadgeModule,
  MenuButtonModule,
  MenuItemModule,
  MenuModule,
  MenuSubButtonModule,
  MenuSubItemModule,
  MenuSubModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-menu-item-composable',
  standalone: true,
  imports: [
    CommonModule,
    IconPlaceholderModule,
    MenuModule,
    MenuItemModule,
    MenuButtonModule,
    MenuBadgeModule,
    MenuActionModule,
    MenuSubModule,
    MenuSubItemModule,
    MenuSubButtonModule,
  ],
  template: `
    <div class="kd:w-72 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2">
      <kd-menu ariaLabel="Menu komposabel 3 level">
        <kd-menu-item>
          <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
            <kd-menu-button [hasSubmenu]="true" [expanded]="level1" (onClick)="level1 = !level1">
              <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
              Katalog Produk
            </kd-menu-button>
            <kd-menu-badge>4</kd-menu-badge>
            <kd-menu-action ariaLabel="Tambah kategori">+</kd-menu-action>
          </div>
          <kd-menu-sub *ngIf="level1">
            <kd-menu-sub-item>
              <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
                <kd-menu-sub-button [hasSubmenu]="true" [expanded]="level2" (onClick)="level2 = !level2">
                  <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
                  Inventori
                </kd-menu-sub-button>
                <kd-menu-badge>3</kd-menu-badge>
              </div>
              <kd-menu-sub *ngIf="level2">
                <kd-menu-sub-item>
                  <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
                    <kd-menu-sub-button [active]="active === 'variants'" (onClick)="active = 'variants'">
                      <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
                      Varian SKU
                    </kd-menu-sub-button>
                    <kd-menu-badge>12</kd-menu-badge>
                  </div>
                </kd-menu-sub-item>
                <kd-menu-sub-item>
                  <kd-menu-sub-button href="#stock" [active]="active === 'stock'" (onClick)="active = 'stock'">
                    <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
                    Stok Menipis
                  </kd-menu-sub-button>
                </kd-menu-sub-item>
              </kd-menu-sub>
            </kd-menu-sub-item>
          </kd-menu-sub>
        </kd-menu-item>
      </kd-menu>
    </div>
  `,
})
export class MenuItemComposableScenarioComponent {
  active = 'variants';
  level1 = true;
  level2 = true;
}
export default MenuItemComposableScenarioComponent;

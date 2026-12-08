import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  IconPlaceholderModule,
  MenuBadgeModule,
  MenuButtonModule,
  MenuItemModule,
  MenuModule,
  MenuSubButtonModule,
  MenuSubItemModule,
  MenuSubModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-menu-item-horizontal',
  standalone: true,
  imports: [
    CommonModule,
    IconPlaceholderModule,
    MenuModule,
    MenuItemModule,
    MenuButtonModule,
    MenuBadgeModule,
    MenuSubModule,
    MenuSubItemModule,
    MenuSubButtonModule,
  ],
  template: `
    <div class="kd:pb-24">
      <kd-menu orientation="horizontal" ariaLabel="Navigasi atas" className="kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5">
        <kd-menu-item className="kd:w-auto">
          <kd-menu-button variant="primary" [active]="active === 'overview'" (onClick)="active = 'overview'; open = false">
            <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
            Ringkasan
          </kd-menu-button>
        </kd-menu-item>
        <kd-menu-item className="kd:w-auto">
          <kd-menu-button [hasSubmenu]="true" [expanded]="open" (onClick)="open = !open">
            <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
            Pengiriman
          </kd-menu-button>
          <kd-menu-sub *ngIf="open" layout="dropdown">
            <kd-menu-sub-item>
              <div class="kd:flex kd:w-full kd:items-center kd:gap-1">
                <kd-menu-sub-button [active]="active === 'pickup'" (onClick)="active = 'pickup'; open = false">
                  <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
                  Jadwal Pickup
                </kd-menu-sub-button>
                <kd-menu-badge>8</kd-menu-badge>
              </div>
            </kd-menu-sub-item>
            <kd-menu-sub-item>
              <kd-menu-sub-button [active]="active === 'tracking'" (onClick)="active = 'tracking'; open = false">
                <kd-icon-placeholder leadingIcon></kd-icon-placeholder>
                Lacak Resi
              </kd-menu-sub-button>
            </kd-menu-sub-item>
          </kd-menu-sub>
        </kd-menu-item>
      </kd-menu>
    </div>
  `,
})
export class MenuItemHorizontalScenarioComponent {
  active = 'overview';
  open = false;
}
export default MenuItemHorizontalScenarioComponent;

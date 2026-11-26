import { Component } from '@angular/core';
import { MenuItemModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-menu-item-basic',
  standalone: true,
  imports: [MenuItemModule],
  template: `
    <div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
      <kd-menu-item label="Pesanan Masuk" [active]="true" [showBadge]="true" badgeLabel="12"></kd-menu-item>
      <kd-menu-item
        label="Pengaturan Kurir"
        [hasSubmenu]="true"
        [expanded]="expanded"
        (onClick)="expanded = !expanded"
      >
        <span>JNE &amp; SiCepat</span>
      </kd-menu-item>
      <kd-menu-item label="Laporan Terkunci" [disabled]="true"></kd-menu-item>
    </div>
  `,
})
export class MenuItemBasicScenarioComponent {
  expanded = false;
}
export default MenuItemBasicScenarioComponent;

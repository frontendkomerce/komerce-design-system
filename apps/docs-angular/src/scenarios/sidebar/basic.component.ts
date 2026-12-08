import { Component } from '@angular/core';
import {
  ButtonModule,
  MenuItemModule,
  MenuModule,
  SidebarBrandModule,
  SidebarModule,
  SidebarNavModule,
  SidebarSectionModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-sidebar-basic',
  standalone: true,
  imports: [ButtonModule, MenuModule, MenuItemModule, SidebarModule, SidebarBrandModule, SidebarNavModule, SidebarSectionModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <div>
        <kd-button variant="outline" size="small" (onClick)="expanded = !expanded">
          {{ expanded ? 'Ciutkan Sidebar' : 'Lebarkan Sidebar' }}
        </kd-button>
      </div>
      <div class="kd:h-56 kd:overflow-hidden kd:rounded-kd-lg kd:border kd:border-border-default">
        <kd-sidebar [expanded]="expanded" ariaLabel="Navigasi utama">
          <kd-sidebar-brand [expanded]="expanded">Komerce</kd-sidebar-brand>
          <kd-sidebar-nav [expanded]="expanded">
            <kd-sidebar-section label="Menu" [expanded]="expanded">
              <kd-menu>
                <kd-menu-item label="Dashboard" variant="primary" [active]="true" [showLabel]="expanded"></kd-menu-item>
                <kd-menu-item label="Pesanan" variant="primary" [showLabel]="expanded"></kd-menu-item>
              </kd-menu>
            </kd-sidebar-section>
          </kd-sidebar-nav>
        </kd-sidebar>
      </div>
    </div>
  `,
})
export class SidebarBasicScenarioComponent {
  expanded = true;
}
export default SidebarBasicScenarioComponent;

import { Component } from '@angular/core';
import {
  ButtonModule,
  MainMenuModule,
  SidebarBrandModule,
  SidebarModule,
  SidebarNavModule,
  SidebarSectionModule,
} from '@komerce-design/angular';

@Component({
  selector: 'scenario-sidebar-basic',
  standalone: true,
  imports: [ButtonModule, MainMenuModule, SidebarModule, SidebarBrandModule, SidebarNavModule, SidebarSectionModule],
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
              <kd-main-menu [active]="true" [showLabel]="expanded" [showTrailingIcon]="false">Dashboard</kd-main-menu>
              <kd-main-menu [showLabel]="expanded" [showTrailingIcon]="false">Pesanan</kd-main-menu>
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

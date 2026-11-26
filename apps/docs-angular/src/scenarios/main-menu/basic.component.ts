import { Component } from '@angular/core';
import { MainMenuModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-main-menu-basic',
  standalone: true,
  imports: [MainMenuModule],
  template: `
    <div class="kd:flex kd:max-w-xs kd:flex-col kd:gap-1">
      <kd-main-menu [active]="active === 'dashboard'" (onClick)="active = 'dashboard'">Dashboard</kd-main-menu>
      <kd-main-menu [active]="active === 'orders'" [showBadge]="true" badgeLabel="8" (onClick)="active = 'orders'">
        Pesanan
      </kd-main-menu>
      <kd-main-menu [disabled]="true">Arsip</kd-main-menu>
      <span data-testid="main-menu-active" class="kd:mt-2 kd:text-sm kd:text-foreground-muted">
        Aktif: {{ active }}
      </span>
    </div>
  `,
})
export class MainMenuBasicScenarioComponent {
  active = 'dashboard';
}
export default MainMenuBasicScenarioComponent;

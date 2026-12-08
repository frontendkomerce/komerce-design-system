import { Component } from '@angular/core';
import { BadgeModule, TopbarContentModule, TopbarModule, TopbarTriggerModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-topbar-basic',
  standalone: true,
  imports: [BadgeModule, TopbarModule, TopbarContentModule, TopbarTriggerModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-2">
      <kd-topbar ariaLabel="Header aplikasi">
        <kd-topbar-trigger ariaLabel="Buka menu navigasi" (onClick)="toggled = toggled + 1"></kd-topbar-trigger>
        <kd-topbar-content>
          <span class="kd:text-sm kd:font-semibold">Komerce Seller</span>
          <kd-badge variant="success">Live</kd-badge>
        </kd-topbar-content>
      </kd-topbar>
      <span data-testid="topbar-clicks" class="kd:text-xs kd:text-foreground-muted">
        Trigger diklik: {{ toggled }}
      </span>
    </div>
  `,
})
export class TopbarBasicScenarioComponent {
  toggled = 0;
}
export default TopbarBasicScenarioComponent;

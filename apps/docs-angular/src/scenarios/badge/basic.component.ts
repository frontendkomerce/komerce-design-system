import { Component } from '@angular/core';
import { BadgeModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-badge-basic',
  standalone: true,
  imports: [BadgeModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <kd-badge variant="primary">Primary</kd-badge>
      <kd-badge variant="secondary">Secondary</kd-badge>
      <kd-badge variant="success">Selesai</kd-badge>
      <kd-badge variant="warning">Menunggu</kd-badge>
      <kd-badge variant="destructive">Dibatalkan</kd-badge>
      <kd-badge variant="info">Diproses</kd-badge>
      <kd-badge variant="outline">Draft</kd-badge>
    </div>
  `,
})
export class BadgeBasicScenarioComponent {}
export default BadgeBasicScenarioComponent;

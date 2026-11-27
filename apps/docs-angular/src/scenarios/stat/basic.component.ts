import { Component } from '@angular/core';
import { StatModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-stat-basic',
  standalone: true,
  imports: [StatModule],
  template: `
    <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-8">
      <kd-stat label="Pesanan Hari Ini" value="1.248" size="sm"></kd-stat>
      <kd-stat label="Total Omzet" value="Rp 48,5 jt" size="md"></kd-stat>
      <kd-stat label="Tingkat Sukses" value="98,4%" size="lg" [reversed]="true"></kd-stat>
      <kd-stat label="Retur" value="12" size="md" [muted]="true"></kd-stat>
    </div>
  `,
})
export class StatBasicScenarioComponent {}
export default StatBasicScenarioComponent;

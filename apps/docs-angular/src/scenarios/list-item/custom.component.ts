import { Component } from '@angular/core';
import { ListModule, ListItemModule, BadgeModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-list-item-custom',
  standalone: true,
  imports: [ListModule, ListItemModule, BadgeModule],
  template: `
    <div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
      <kd-list gap="md">
        <kd-list-item size="md" marker="🚀">
          Instant Courier — pengiriman instan dalam kota maksimal 3 jam sampai
        </kd-list-item>
        <kd-list-item size="md" marker="📦">
          Reguler Express — estimasi tiba 1–2 hari kerja ke seluruh kota utama
        </kd-list-item>
        <kd-list-item size="md">
          <kd-badge slot="marker" variant="success">NEW</kd-badge>
          Same-Day Hub — penjemputan terjadwal langsung dari gudang mitra
        </kd-list-item>
      </kd-list>
    </div>
  `,
})
export class ListItemCustomScenarioComponent {}
export default ListItemCustomScenarioComponent;

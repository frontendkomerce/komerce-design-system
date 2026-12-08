import { Component } from '@angular/core';
import {
  ListModule,
  ListItemModule,
  ListItemContentModule,
  ListItemTitleModule,
  ListItemDescriptionModule,
  ListItemTrailingModule,
  BadgeModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-list-item-custom',
  standalone: true,
  imports: [
    ListModule,
    ListItemModule,
    ListItemContentModule,
    ListItemTitleModule,
    ListItemDescriptionModule,
    ListItemTrailingModule,
    BadgeModule,
  ],
  template: `
    <div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
      <kd-list gap="md" [divided]="true">
        <kd-list-item size="md" marker="🚀">
          <kd-list-item-content>
            <kd-list-item-title>Instant Courier</kd-list-item-title>
            <kd-list-item-description>Pengiriman instan dalam kota maksimal 3 jam sampai</kd-list-item-description>
          </kd-list-item-content>
          <kd-list-item-trailing>
            <span>Rp 18.000</span>
            <kd-badge variant="success">Tercepat</kd-badge>
          </kd-list-item-trailing>
        </kd-list-item>
        <kd-list-item size="md" marker="📦">
          <kd-list-item-content>
            <kd-list-item-title>Reguler Express</kd-list-item-title>
            <kd-list-item-description>Estimasi tiba 1–2 hari kerja ke seluruh kota utama</kd-list-item-description>
          </kd-list-item-content>
          <kd-list-item-trailing>
            <span>Rp 11.000</span>
            <kd-badge variant="primary">Populer</kd-badge>
          </kd-list-item-trailing>
        </kd-list-item>
        <kd-list-item size="md">
          <kd-badge slot="marker" variant="outline">NEW</kd-badge>
          <kd-list-item-content>
            <kd-list-item-title>Same-Day Hub</kd-list-item-title>
            <kd-list-item-description>Penjemputan terjadwal langsung dari gudang mitra</kd-list-item-description>
          </kd-list-item-content>
          <kd-list-item-trailing>Rp 15.000</kd-list-item-trailing>
        </kd-list-item>
      </kd-list>
    </div>
  `,
})
export class ListItemCustomScenarioComponent {}
export default ListItemCustomScenarioComponent;

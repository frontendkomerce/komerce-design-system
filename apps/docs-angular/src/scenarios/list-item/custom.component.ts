import { Component } from '@angular/core';
import { ListModule, ListItemModule, BadgeModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-list-item-custom',
  standalone: true,
  imports: [ListModule, ListItemModule, BadgeModule],
  template: `
    <div data-testid="scenario-list-item-custom" class="kd:flex kd:max-w-md kd:flex-col kd:gap-2">
      <kd-list gap="sm" [divided]="true">
        <kd-list-item
          size="md"
          marker="🚀"
          description="Pengiriman instan dalam kota maksimal 3 jam sampai"
          value="Rp 18.000"
          [selected]="selected === 0"
          (onClick)="selected = 0"
        >
          Instant Courier
          <kd-badge slot="trailing" variant="success">Tercepat</kd-badge>
        </kd-list-item>
        <kd-list-item
          size="md"
          marker="📦"
          description="Estimasi tiba 1–2 hari kerja ke seluruh kota utama"
          value="Rp 11.000"
          [selected]="selected === 1"
          (onClick)="selected = 1"
        >
          Reguler Express
          <kd-badge slot="trailing" variant="primary">Populer</kd-badge>
        </kd-list-item>
        <kd-list-item
          size="md"
          marker="🚛"
          description="Khusus paket berat di atas 10 kg dengan tarif hemat"
          value="Rp 35.000"
          [selected]="selected === 2"
          (onClick)="selected = 2"
        >
          Trucking Cargo
          <kd-badge slot="trailing" variant="outline">Kargo</kd-badge>
        </kd-list-item>
      </kd-list>
    </div>
  `,
})
export class ListItemCustomScenarioComponent {
  selected = 0;
}
export default ListItemCustomScenarioComponent;

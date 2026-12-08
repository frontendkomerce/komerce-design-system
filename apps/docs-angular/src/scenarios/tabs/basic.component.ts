import { Component } from '@angular/core';
import { TabItemModule, TabPanelModule, TabsModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tabs-basic',
  standalone: true,
  imports: [TabsModule, TabItemModule, TabPanelModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <kd-tabs ariaLabel="Status pesanan">
        <kd-tab-item id="tab-semua" controls="panel-semua" [active]="tab === 'semua'" (onClick)="tab = 'semua'">
          Semua
        </kd-tab-item>
        <kd-tab-item id="tab-dikirim" controls="panel-dikirim" [active]="tab === 'dikirim'" (onClick)="tab = 'dikirim'">
          Dikirim
        </kd-tab-item>
        <kd-tab-item id="tab-selesai" controls="panel-selesai" [active]="tab === 'selesai'" (onClick)="tab = 'selesai'">
          Selesai
        </kd-tab-item>
      </kd-tabs>
      <kd-tab-panel id="panel-semua" labelledBy="tab-semua" [active]="tab === 'semua'">
        Menampilkan seluruh 240 pesanan aktif.
      </kd-tab-panel>
      <kd-tab-panel id="panel-dikirim" labelledBy="tab-dikirim" [active]="tab === 'dikirim'">
        Menampilkan 48 pesanan dalam perjalanan kurir.
      </kd-tab-panel>
      <kd-tab-panel id="panel-selesai" labelledBy="tab-selesai" [active]="tab === 'selesai'">
        Menampilkan 192 pesanan yang sudah diterima.
      </kd-tab-panel>
    </div>
  `,
})
export class TabsBasicScenarioComponent {
  tab: 'semua' | 'dikirim' | 'selesai' = 'semua';
}
export default TabsBasicScenarioComponent;

import { Component } from '@angular/core';
import { TabItemModule, TabPanelModule, TabsModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-tabs-disabled',
  standalone: true,
  imports: [TabsModule, TabItemModule, TabPanelModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-4">
      <kd-tabs ariaLabel="Layanan pengiriman">
        <kd-tab-item
          id="tab-reguler"
          controls="panel-reguler"
          [active]="tab === 'reguler'"
          [showIcon]="true"
          [showNum]="true"
          num="128"
          (onClick)="tab = 'reguler'"
        >
          Reguler
        </kd-tab-item>
        <kd-tab-item
          id="tab-express"
          controls="panel-express"
          [active]="tab === 'express'"
          [showNum]="true"
          num="34"
          (onClick)="tab = 'express'"
        >
          Express
        </kd-tab-item>
        <kd-tab-item
          id="tab-luar-negeri"
          controls="panel-luar-negeri"
          [active]="tab === 'luar-negeri'"
          [disabled]="true"
          [showNum]="true"
          num="0"
          (onClick)="tab = 'luar-negeri'"
        >
          Luar Negeri (Nonaktif)
        </kd-tab-item>
        <kd-tab-item
          id="tab-kargo"
          controls="panel-kargo"
          [active]="tab === 'kargo'"
          [showNum]="true"
          num="19"
          (onClick)="tab = 'kargo'"
        >
          Kargo Berat
        </kd-tab-item>
      </kd-tabs>
      <kd-tab-panel id="panel-reguler" labelledBy="tab-reguler" [active]="tab === 'reguler'">
        Layanan Reguler: 128 resi aktif (estimasi 2–3 hari kerja).
      </kd-tab-panel>
      <kd-tab-panel id="panel-express" labelledBy="tab-express" [active]="tab === 'express'">
        Layanan Express: 34 resi prioritas esok sampai.
      </kd-tab-panel>
      <kd-tab-panel id="panel-luar-negeri" labelledBy="tab-luar-negeri" [active]="tab === 'luar-negeri'">
        Layanan pengiriman internasional belum diaktifkan untuk toko ini.
      </kd-tab-panel>
      <kd-tab-panel id="panel-kargo" labelledBy="tab-kargo" [active]="tab === 'kargo'">
        Layanan Kargo Berat: 19 pengiriman partai besar (&gt;10 kg).
      </kd-tab-panel>
      <span data-testid="tabs-disabled-active" class="kd:text-xs kd:text-foreground-muted">
        Tab aktif: {{ tab }}
      </span>
    </div>
  `,
})
export class TabsDisabledScenarioComponent {
  tab: 'reguler' | 'express' | 'luar-negeri' | 'kargo' = 'reguler';
}
export default TabsDisabledScenarioComponent;

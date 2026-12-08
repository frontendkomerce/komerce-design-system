import { Component } from '@angular/core';
import { ButtonModule, CardFooterModule, CardHeaderModule, CardModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-card-basic',
  standalone: true,
  imports: [ButtonModule, CardModule, CardHeaderModule, CardFooterModule],
  template: `
    <kd-card className="kd:max-w-sm">
      <kd-card-header title="Ringkasan Gudang" subtitle="Status pengiriman hari ini"></kd-card-header>
      <div class="kd:px-6 kd:py-3 kd:text-sm kd:text-foreground-muted">
        128 paket siap dijemput oleh kurir reguler sebelum pukul 17.00 WIB.
      </div>
      <kd-card-footer>
        <kd-button variant="primary" size="small">Lihat Detail</kd-button>
      </kd-card-footer>
    </kd-card>
  `,
})
export class CardBasicScenarioComponent {}
export default CardBasicScenarioComponent;

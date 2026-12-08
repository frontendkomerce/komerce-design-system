import { Component } from '@angular/core';
import { InputTextModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-text-affix',
  standalone: true,
  imports: [InputTextModule],
  template: `
    <div data-testid="scenario-input-text-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <kd-input-text label="Harga Produk" type="number" prefix="Rp" suffix="IDR" placeholder="0" [showHint]="false" [value]="price" (onValueChange)="price = $event"></kd-input-text>
      <kd-input-text label="Nomor WhatsApp" type="tel" prefix="+62" placeholder="812xxxx" [showHint]="false" [value]="phone" (onValueChange)="phone = $event"></kd-input-text>
      <kd-input-text label="Berat Paket" type="number" suffix="kg" placeholder="0" [showHint]="false" [value]="weight" (onValueChange)="weight = $event"></kd-input-text>
      <kd-input-text label="Alamat Toko (Addon)" affixVariant="addon" prefix="https://" suffix=".komerce.id" placeholder="namatoko" [showHint]="false" [value]="subdomain" (onValueChange)="subdomain = $event"></kd-input-text>
    </div>
  `,
})
export class InputTextAffixScenarioComponent {
  price = '150000';
  phone = '81234567890';
  weight = '2.5';
  subdomain = 'tokomaju';
}

export default InputTextAffixScenarioComponent;

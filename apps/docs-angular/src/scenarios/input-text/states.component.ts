import { Component } from '@angular/core';
import { InputTextModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-text-states',
  standalone: true,
  imports: [InputTextModule],
  template: `
    <div data-testid="scenario-input-text-states" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
      <kd-input-text label="Kode SKU (Ikon & Counter)" [showLeftIcon]="true" [showCharacterCount]="true" [maxLength]="32" hint="Huruf besar dan angka." [value]="sku" (onValueChange)="sku = $event"></kd-input-text>
      <kd-input-text label="Validasi Async" [validating]="true" value="toko_baru" hint="Memeriksa ketersediaan nama..."></kd-input-text>
      <kd-input-text label="State Error" [error]="true" errorMessage="Email sudah terdaftar." value="budi@komerce.id"></kd-input-text>
      <kd-input-text label="Nonaktif & Hanya Baca" [disabled]="true" value="ID-LOCKED-001" hint="Tidak dapat diubah."></kd-input-text>
    </div>
  `,
})
export class InputTextStatesScenarioComponent {
  sku = 'KMC-2026';
}

export default InputTextStatesScenarioComponent;

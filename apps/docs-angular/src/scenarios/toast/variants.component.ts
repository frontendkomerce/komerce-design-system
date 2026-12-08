import { Component } from '@angular/core';
import { ToastModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-toast-variants',
  standalone: true,
  imports: [ToastModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-toast [open]="true" placement="inline" type="success" title="Berhasil disimpan" description="Perubahan toko aktif." [showDescription]="true" [showClose]="false" [duration]="0"></kd-toast>
      <kd-toast [open]="true" placement="inline" type="info" title="Sinkronisasi berjalan" description="Memperbarui stok dari gudang." [showDescription]="true" [showClose]="false" [duration]="0"></kd-toast>
      <kd-toast [open]="true" placement="inline" type="warning" title="Stok menipis" description="Sisa 3 unit pada SKU utama." [showDescription]="true" [showClose]="false" [duration]="0"></kd-toast>
      <kd-toast [open]="true" placement="inline" type="error" title="Gagal mengirim" description="Periksa koneksi internet Anda." [showDescription]="true" [showClose]="false" [duration]="0"></kd-toast>
    </div>
  `,
})
export class ToastVariantsScenarioComponent {}
export default ToastVariantsScenarioComponent;

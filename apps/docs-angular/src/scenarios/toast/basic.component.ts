import { Component } from '@angular/core';
import { ButtonModule, ToasterModule, toast } from '@km-design-system/angular';

const TYPES = ['success', 'info', 'warning', 'error'] as const;

@Component({
  selector: 'scenario-toast-basic',
  standalone: true,
  imports: [ButtonModule, ToasterModule],
  template: `
    <div data-testid="scenario-toast-basic" class="kd:flex kd:flex-wrap kd:items-center kd:gap-3">
      <kd-button variant="primary" (onClick)="showToast()">
        Tampilkan Toast
      </kd-button>
      <kd-button variant="secondary" (onClick)="dismissAll()">
        Tutup Semua
      </kd-button>
      <kd-toaster placement="top-right" [closeButton]="true"></kd-toaster>
    </div>
  `,
})
export class ToastBasicScenarioComponent {
  private seq = 0;

  showToast() {
    this.seq += 1;
    const type = TYPES[(this.seq - 1) % TYPES.length];
    toast[type](`Perubahan Disimpan #${this.seq}`, {
      description: 'Geser kiri/kanan untuk dismiss, atau hover / Alt+T untuk expand daftar.',
      duration: 5000,
      showClose: true,
    });
  }

  dismissAll() {
    toast.dismissAll();
  }
}
export default ToastBasicScenarioComponent;

import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  ButtonModule,
  ToastModule,
  ToastViewportModule,
  createOverlayController,
} from '@komerce-design/angular';

const overlay = createOverlayController({
  defaultPlacement: 'top-right',
  defaultDuration: 0,
  defaultShowClose: true,
});

@Component({
  selector: 'scenario-toast-basic',
  standalone: true,
  imports: [ButtonModule, ToastModule, ToastViewportModule],
  template: `
    <div data-testid="scenario-toast-basic" class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="primary" (onClick)="showToast()">
        Tampilkan Toast
      </kd-button>
      <kd-toast-viewport placement="top-right">
        <kd-toast
          [id]="toast.id"
          [open]="toast.open"
          [type]="toast.type"
          placement="inline"
          [title]="toast.title"
          [description]="toast.description"
          [showDescription]="toast.showDescription"
          [showClose]="toast.showClose"
          (onClose)="closeToast()"
        ></kd-toast>
      </kd-toast-viewport>
    </div>
  `,
})
export class ToastBasicScenarioComponent implements OnInit, OnDestroy {
  toast = overlay.getToastSnapshot();
  private unsub: (() => void) | null = null;

  ngOnInit() {
    this.unsub = overlay.subscribeToast((next) => {
      this.toast = { ...next };
    });
  }

  ngOnDestroy() {
    this.unsub?.();
  }

  showToast() {
    overlay.success('Perubahan Disimpan', {
      description: 'Data produk berhasil diperbarui.',
      duration: 0,
      showClose: true,
    });
  }

  closeToast() {
    overlay.dismissToast(this.toast.id);
  }
}
export default ToastBasicScenarioComponent;

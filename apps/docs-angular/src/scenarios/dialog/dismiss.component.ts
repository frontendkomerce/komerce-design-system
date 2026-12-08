import { Component } from '@angular/core';
import {
  DialogModule,
  DialogHeaderModule,
  DialogTitleModule,
  DialogDescriptionModule,
  DialogFooterModule,
  DialogCloseModule,
  ButtonModule,
  SwitchButtonModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-dialog-dismiss',
  standalone: true,
  imports: [
    DialogModule,
    DialogHeaderModule,
    DialogTitleModule,
    DialogDescriptionModule,
    DialogFooterModule,
    DialogCloseModule,
    ButtonModule,
    SwitchButtonModule,
  ],
  template: `
    <div data-testid="scenario-dialog-dismiss" class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <kd-button variant="secondary" (onClick)="open = true">
        Uji Kontrol Dismiss
      </kd-button>
      <kd-switch-button size="small" [checked]="closeOnBackdropClick" (onCheckedChange)="closeOnBackdropClick = $event">
        Close on Backdrop
      </kd-switch-button>
      <kd-switch-button size="small" [checked]="closeOnEscape" (onCheckedChange)="closeOnEscape = $event">
        Close on Escape
      </kd-switch-button>
      <kd-switch-button size="small" [checked]="preventClose" (onCheckedChange)="preventClose = $event">
        Prevent Close
      </kd-switch-button>
      <kd-dialog
        id="demo-dialog-dismiss"
        [open]="open"
        [closeOnBackdropClick]="closeOnBackdropClick"
        [closeOnEscape]="closeOnEscape"
        [preventClose]="preventClose"
        (onOpenChange)="open = $event"
      >
        <kd-dialog-header>
          <kd-dialog-title>Pengaturan Penutupan Modal</kd-dialog-title>
          <kd-dialog-description>
            Ubah switch di dalam atau di luar dialog untuk menguji closeOnBackdropClick, closeOnEscape, dan preventClose.
          </kd-dialog-description>
        </kd-dialog-header>
        <div class="kd:flex kd:flex-col kd:gap-2.5 kd:py-1">
          <kd-switch-button size="small" [checked]="closeOnBackdropClick" (onCheckedChange)="closeOnBackdropClick = $event">
            Izinkan tutup saat klik backdrop
          </kd-switch-button>
          <kd-switch-button size="small" [checked]="closeOnEscape" (onCheckedChange)="closeOnEscape = $event">
            Izinkan tutup dengan tombol Escape
          </kd-switch-button>
          <kd-switch-button size="small" [checked]="preventClose" (onCheckedChange)="preventClose = $event">
            Kunci dialog (preventClose)
          </kd-switch-button>
        </div>
        <kd-dialog-footer>
          <kd-dialog-close [disabled]="preventClose">Tutup</kd-dialog-close>
          <kd-button variant="primary" (onClick)="open = false">
            Selesai Paksa
          </kd-button>
        </kd-dialog-footer>
      </kd-dialog>
    </div>
  `,
})
export class DialogDismissScenarioComponent {
  open = false;
  closeOnBackdropClick = false;
  closeOnEscape = true;
  preventClose = false;
}
export default DialogDismissScenarioComponent;

import { Component } from '@angular/core';
import {
  DialogModule,
  DialogHeaderModule,
  DialogTitleModule,
  DialogDescriptionModule,
  DialogFooterModule,
  DialogCloseModule,
  ButtonModule,
  InputTextModule,
} from '@km-design-system/angular';

@Component({
  selector: 'scenario-dialog-basic',
  standalone: true,
  imports: [
    DialogModule,
    DialogHeaderModule,
    DialogTitleModule,
    DialogDescriptionModule,
    DialogFooterModule,
    DialogCloseModule,
    ButtonModule,
    InputTextModule,
  ],
  template: `
    <div data-testid="scenario-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="primary" (onClick)="open = true">
        Edit Profil
      </kd-button>
      <span data-testid="dialog-basic-result" class="kd:text-sm kd:text-foreground-muted">
        Profil: {{ savedName }}
      </span>
      <kd-dialog id="demo-dialog-basic" [open]="open" (onOpenChange)="open = $event">
        <kd-dialog-header>
          <kd-dialog-title>Edit Profil Mitra</kd-dialog-title>
          <kd-dialog-description>
            Perbarui informasi profil toko Anda. Klik simpan setelah selesai.
          </kd-dialog-description>
        </kd-dialog-header>
        <div class="kd:flex kd:flex-col kd:gap-3 kd:py-1">
          <kd-input-text
            label="Nama Lengkap"
            [showLabel]="true"
            [value]="name"
            (onValueChange)="name = $event"
          ></kd-input-text>
        </div>
        <kd-dialog-footer>
          <kd-dialog-close>Batal</kd-dialog-close>
          <kd-button variant="primary" (onClick)="saveProfile()">
            Simpan Perubahan
          </kd-button>
        </kd-dialog-footer>
      </kd-dialog>
    </div>
  `,
})
export class DialogBasicScenarioComponent {
  open = false;
  name = 'Budi Santoso';
  savedName = 'Budi Santoso';

  saveProfile() {
    this.savedName = this.name;
    this.open = false;
  }
}
export default DialogBasicScenarioComponent;

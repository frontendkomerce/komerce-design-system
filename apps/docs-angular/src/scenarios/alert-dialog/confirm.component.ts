import { Component } from '@angular/core';
import { DialogModule, ButtonModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-alert-dialog-confirm',
  standalone: true,
  imports: [DialogModule, ButtonModule],
  template: `
    <div class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="primary" (onClick)="open = true">Terbitkan Produk</kd-button>
      <span data-testid="alert-dialog-result" class="kd:text-sm kd:text-foreground-muted">
        {{ result }}
      </span>
      <kd-dialog
        id="confirm-publish-dialog"
        role="alertdialog"
        [open]="open"
        [showFooter]="true"
        [closeOnBackdropClick]="false"
        heading="Terbitkan produk ke katalog?"
        description="Produk akan langsung terlihat oleh seluruh pembeli."
        cancelLabel="Batal"
        confirmLabel="Ya, Terbitkan"
        [destructive]="false"
        (onCancel)="handleCancel()"
        (onConfirm)="handleConfirm()"
      ></kd-dialog>
    </div>
  `,
})
export class AlertDialogConfirmScenarioComponent {
  open = false;
  result = 'Belum ada aksi';

  handleCancel() {
    this.result = 'Dibatalkan';
    this.open = false;
  }

  handleConfirm() {
    this.result = 'Diterbitkan';
    this.open = false;
  }
}
export default AlertDialogConfirmScenarioComponent;

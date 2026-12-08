import { Component } from '@angular/core';
import { DialogModule, ButtonModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-dialog-confirm',
  standalone: true,
  imports: [DialogModule, ButtonModule],
  template: `
    <div data-testid="scenario-dialog-confirm" class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="destructive" (onClick)="open = true">Hapus Produk</kd-button>
      <span data-testid="dialog-confirm-result" class="kd:text-sm kd:text-foreground-muted">
        {{ result }}
      </span>
      <kd-dialog
        id="confirm-delete-dialog"
        [role]="'alertdialog'"
        [open]="open"
        [showFooter]="true"
        [closeOnBackdropClick]="false"
        heading="Hapus produk dari katalog?"
        description="Tindakan ini tidak dapat dibatalkan dan data produk akan dihapus permanen."
        cancelLabel="Batal"
        confirmLabel="Ya, Hapus"
        [destructive]="true"
        (onOpenChange)="open = $event"
        (onCancel)="handleCancel()"
        (onConfirm)="handleConfirm()"
      ></kd-dialog>
    </div>
  `,
})
export class DialogConfirmScenarioComponent {
  open = false;
  result = 'Belum ada aksi';

  handleCancel() {
    this.result = 'Dibatalkan';
    this.open = false;
  }

  handleConfirm() {
    this.result = 'Dihapus';
    this.open = false;
  }
}
export default DialogConfirmScenarioComponent;

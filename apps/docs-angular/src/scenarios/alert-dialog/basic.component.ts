import { Component } from '@angular/core';
import { AlertDialogModule, ButtonModule } from '@komerce-design/angular';

@Component({
  selector: 'scenario-alert-dialog-basic',
  standalone: true,
  imports: [AlertDialogModule, ButtonModule],
  template: `
    <div data-testid="scenario-alert-dialog-basic" class="kd:flex kd:items-center kd:gap-4">
      <kd-button variant="destructive" (onClick)="open = true">
        Hapus Produk
      </kd-button>
      <kd-alert-dialog
        id="demo-alert-dialog"
        [open]="open"
        heading="Hapus Produk?"
        description="Tindakan ini tidak dapat dibatalkan."
        cancelLabel="Batal"
        confirmLabel="Ya, Hapus"
        [destructive]="true"
        (onCancel)="open = false"
        (onConfirm)="open = false"
        (onOpenChange)="open = $event"
      ></kd-alert-dialog>
    </div>
  `,
})
export class AlertDialogBasicScenarioComponent {
  open = false;
}
export default AlertDialogBasicScenarioComponent;

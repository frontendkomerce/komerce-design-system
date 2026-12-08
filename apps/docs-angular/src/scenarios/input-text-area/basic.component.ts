import { Component } from '@angular/core';
import { InputTextAreaModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-text-area-basic',
  standalone: true,
  imports: [InputTextAreaModule],
  template: `
    <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
      <kd-input-text-area
        label="Catatan Pengiriman"
        placeholder="Contoh: Titipkan di pos satpam"
        [rows]="3"
        [maxLength]="120"
        [showCharacterCount]="true"
        [value]="note"
        (onValueChange)="note = $event"
      ></kd-input-text-area>
      <span data-testid="input-textarea-value" class="kd:text-sm kd:text-foreground-muted">
        Panjang: {{ note.length }} karakter
      </span>
    </div>
  `,
})
export class InputTextAreaBasicScenarioComponent {
  note = '';
}
export default InputTextAreaBasicScenarioComponent;

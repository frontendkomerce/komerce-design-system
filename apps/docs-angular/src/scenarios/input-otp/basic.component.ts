import { Component } from '@angular/core';
import { InputOTPModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-input-otp-basic',
  standalone: true,
  imports: [InputOTPModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-input-otp
        label="Kode Verifikasi OTP"
        hint="Masukkan 6 digit kode dari SMS."
        [length]="6"
        [value]="code"
        (onValueChange)="code = $event"
      ></kd-input-otp>
      <span data-testid="otp-value" class="kd:text-sm kd:text-foreground-muted">
        Kode: {{ code || '(kosong)' }}
      </span>
    </div>
  `,
})
export class InputOTPBasicScenarioComponent {
  code = '';
}
export default InputOTPBasicScenarioComponent;

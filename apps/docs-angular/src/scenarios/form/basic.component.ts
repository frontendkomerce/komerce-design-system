import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ButtonModule, InputTextModule, createFormController } from '@km-design-system/angular';

@Component({
  selector: 'scenario-form-basic',
  standalone: true,
  imports: [CommonModule, ButtonModule, InputTextModule],
  template: `
    <form data-testid="scenario-form-basic" class="kd:flex kd:max-w-md kd:flex-col kd:gap-3" novalidate (submit)="onSubmit($event)">
      <kd-input-text
        label="Nama Lengkap"
        placeholder="Budi Santoso"
        hint="Minimal 3 karakter."
        [value]="fullName.value"
        [error]="fullName.error"
        [errorMessage]="fullName.errorMessage"
        (onValueChange)="fullName.onValueChange($event)"
        (onBlur)="fullName.onBlur()"
      ></kd-input-text>
      <kd-input-text
        type="email"
        label="Email Kerja"
        placeholder="budi@komerce.id"
        [showHint]="false"
        [value]="email.value"
        [error]="email.error"
        [errorMessage]="email.errorMessage"
        (onValueChange)="email.onValueChange($event)"
        (onBlur)="email.onBlur()"
      ></kd-input-text>
      <kd-input-text
        type="password"
        label="Kata Sandi"
        placeholder="Minimal 6 karakter"
        [showHint]="false"
        [value]="password.value"
        [error]="password.error"
        [errorMessage]="password.errorMessage"
        (onValueChange)="password.onValueChange($event)"
        (onBlur)="password.onBlur()"
      ></kd-input-text>
      <kd-input-text
        type="password"
        label="Konfirmasi Kata Sandi"
        placeholder="Ulangi kata sandi"
        [showHint]="false"
        [value]="confirmPassword.value"
        [error]="confirmPassword.error"
        [errorMessage]="confirmPassword.errorMessage"
        (onValueChange)="confirmPassword.onValueChange($event)"
        (onBlur)="confirmPassword.onBlur()"
      ></kd-input-text>
      <div class="kd:flex kd:items-center kd:gap-2">
        <kd-button variant="primary" type="submit" data-testid="form-basic-submit">Daftar Akun</kd-button>
        <kd-button variant="secondary" type="button" data-testid="form-basic-reset" (onClick)="onReset()">Reset</kd-button>
      </div>
      <p data-testid="form-basic-status" class="kd:text-xs kd:text-foreground-muted">Status: {{ status }}</p>
    </form>
  `,
})
export class AngularFormBasicScenarioComponent implements OnDestroy {
  status = 'Belum dikirim';

  form = createFormController({
    initialValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    rules: {
      fullName: {
        required: 'Nama lengkap wajib diisi.',
        minLength: { value: 3, message: 'Nama minimal 3 karakter.' },
      },
      email: {
        required: 'Email wajib diisi.',
        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Format email tidak valid.' },
      },
      password: {
        required: 'Kata sandi wajib diisi.',
        minLength: { value: 6, message: 'Kata sandi minimal 6 karakter.' },
      },
      confirmPassword: {
        required: 'Konfirmasi kata sandi wajib diisi.',
        validate: (val, all) => (val !== all.password ? 'Konfirmasi kata sandi tidak cocok.' : null),
      },
    },
  });

  fullName = this.form.bindField('fullName');
  email = this.form.bindField('email');
  password = this.form.bindField('password');
  confirmPassword = this.form.bindField('confirmPassword');

  private unsub = this.form.subscribe(() => {
    this.fullName = this.form.bindField('fullName');
    this.email = this.form.bindField('email');
    this.password = this.form.bindField('password');
    this.confirmPassword = this.form.bindField('confirmPassword');
  });

  async onSubmit(e: Event) {
    e.preventDefault();
    await this.form.handleSubmit(
      (values) => { this.status = `Terkirim: ${values.fullName} (${values.email})`; },
      (errors) => { this.status = `Validasi gagal (${Object.keys(errors).length} field)`; }
    );
  }

  onReset() {
    this.form.reset();
    this.status = 'Form direset';
  }

  ngOnDestroy() {
    this.unsub();
    this.form.dispose();
  }
}

export default AngularFormBasicScenarioComponent;

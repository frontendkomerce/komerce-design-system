import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { ButtonModule, InputTextModule, createFormController } from '@km-design-system/angular';

const TAKEN_USERNAMES = new Set(['admin', 'komerce', 'root']);

@Component({
  selector: 'scenario-form-async-validation',
  standalone: true,
  imports: [CommonModule, ButtonModule, InputTextModule],
  template: `
    <div data-testid="scenario-form-async" class="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
      <form class="kd:flex kd:flex-col kd:gap-3" novalidate (submit)="onSubmit($event)">
        <kd-input-text
          label="Username"
          placeholder="Coba ketik: admin atau budi_shop"
          hint="Nama 'admin' dan 'komerce' sudah dipakai."
          [value]="username.value"
          [error]="username.error"
          [errorMessage]="username.errorMessage"
          [validating]="username.validating"
          (onValueChange)="username.onValueChange($event)"
          (onBlur)="username.onBlur()"
        ></kd-input-text>
        <kd-input-text
          label="Kode Kupon (Opsional)"
          placeholder="PROMO2026"
          [showHint]="false"
          [value]="coupon.value"
          [error]="coupon.error"
          [errorMessage]="coupon.errorMessage"
          (onValueChange)="coupon.onValueChange($event)"
          (onBlur)="coupon.onBlur()"
        ></kd-input-text>
        <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
          <kd-button variant="primary" type="submit" data-testid="form-async-submit">Simpan</kd-button>
          <kd-button variant="secondary" type="button" data-testid="form-async-server-err" (onClick)="triggerServerError()">Simulasi Server Error</kd-button>
          <kd-button variant="secondary" type="button" data-testid="form-async-clear-err" (onClick)="clearErrors()">Bersihkan Error</kd-button>
        </div>
      </form>
      <p data-testid="form-async-status" class="kd:text-xs kd:text-foreground-muted">Status: {{ status }}</p>
      <div data-testid="form-async-log" class="kd:rounded-md kd:border kd:border-border-subtle kd:bg-surface-subtle kd:p-2 kd:text-xs kd:text-foreground-muted">
        {{ logs.length === 0 ? 'Log async: belum ada permintaan.' : logs.join(' · ') }}
      </div>
    </div>
  `,
})
export class AngularFormAsyncValidationScenarioComponent implements OnDestroy {
  status = 'Siap memeriksa';
  logs: string[] = [];

  private pushLog(msg: string) {
    this.logs = [msg, ...this.logs].slice(0, 5);
  }

  form = createFormController({
    initialValues: { username: '', coupon: '' },
    rules: {
      username: {
        required: 'Username wajib diisi.',
        minLength: { value: 3, message: 'Username minimal 3 karakter.' },
        debounceMs: 200,
        asyncValidate: (val, signal) =>
          new Promise((resolve) => {
            this.pushLog(`Cek async: "${val}"`);
            const timer = setTimeout(() => {
              if (signal.aborted) return resolve(null);
              const taken = TAKEN_USERNAMES.has(val.trim().toLowerCase());
              this.pushLog(taken ? `Ditolak: "${val}" sudah dipakai` : `Tersedia: "${val}"`);
              resolve(taken ? `Username "${val}" sudah digunakan.` : null);
            }, 220);
            signal.addEventListener('abort', () => {
              clearTimeout(timer);
              this.pushLog(`Dibatalkan (AbortSignal): "${val}"`);
              resolve(null);
            });
          }),
      },
    },
  });

  username = this.form.bindField('username');
  coupon = this.form.bindField('coupon');

  private unsub = this.form.subscribe(() => {
    this.username = this.form.bindField('username');
    this.coupon = this.form.bindField('coupon');
  });

  async onSubmit(e: Event) {
    e.preventDefault();
    await this.form.handleSubmit(
      (values) => { this.status = `Username "${values.username}" valid & tersimpan`; },
      (errors) => { this.status = `Gagal: ${Object.values(errors).join(', ')}`; }
    );
  }

  triggerServerError() {
    this.form.setErrors({ coupon: 'Kode kupon sudah kedaluwarsa di server.' }, { merge: true });
    this.status = 'Server error disuntikkan via setErrors';
  }

  clearErrors() {
    this.form.setErrors({});
    this.status = 'Semua error dibersihkan';
  }

  ngOnDestroy() {
    this.unsub();
    this.form.dispose();
  }
}

export default AngularFormAsyncValidationScenarioComponent;

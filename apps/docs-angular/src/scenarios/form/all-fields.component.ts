import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import {
  ButtonModule,
  CheckboxModule,
  DatePickerModule,
  InputDropdownItemModule,
  InputDropdownModule,
  InputFileDropZoneModule,
  InputFileInputModule,
  InputImageUploaderModule,
  InputMultipleFileUploadModule,
  InputOTPModule,
  InputTextAreaModule,
  InputTextModule,
  RadioButtonModule,
  SliderModule,
  SwitchButtonModule,
  TimePickerModule,
  createFormController,
} from '@km-design-system/angular';

const COURIERS = [
  { id: 'jne', label: 'JNE Reguler' },
  { id: 'sicepat', label: 'SiCepat BEST' },
  { id: 'jnt', label: 'J&T Express' },
];

@Component({
  selector: 'scenario-form-all-fields',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CheckboxModule,
    DatePickerModule,
    InputDropdownModule,
    InputDropdownItemModule,
    InputFileDropZoneModule,
    InputFileInputModule,
    InputImageUploaderModule,
    InputMultipleFileUploadModule,
    InputOTPModule,
    InputTextAreaModule,
    InputTextModule,
    RadioButtonModule,
    SliderModule,
    SwitchButtonModule,
    TimePickerModule,
  ],
  template: `
    <form data-testid="scenario-form-all-fields" class="kd:flex kd:max-w-2xl kd:flex-col kd:gap-4" novalidate (submit)="onSubmit($event)">
      <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
        <kd-input-text
          label="Nama Toko"
          placeholder="Masukkan nama toko"
          [showHint]="false"
          [value]="storeName.value"
          [error]="storeName.error"
          [errorMessage]="storeName.errorMessage"
          (onValueChange)="storeName.onValueChange($event)"
          (onBlur)="storeName.onBlur()"
        ></kd-input-text>
        <kd-input-dropdown
          label="Kurir Utama"
          placeholder="Pilih kurir"
          [showSearch]="false"
          [value]="courier.value"
          [displayValue]="courierLabel"
          [error]="courier.error"
          [errorMessage]="courier.errorMessage"
          (onValueChange)="courier.onValueChange($event)"
        >
          <kd-input-dropdown-item *ngFor="let c of couriers" [value]="c.id" [selected]="c.id === courier.value">
            {{ c.label }}
          </kd-input-dropdown-item>
        </kd-input-dropdown>
        <kd-date-picker
          label="Tanggal Penjemputan"
          placeholder="Pilih tanggal"
          [value]="pickupDate.value"
          (onValueChange)="pickupDate.onValueChange($event)"
        ></kd-date-picker>
        <kd-time-picker
          label="Jam Penjemputan"
          [value]="pickupTime.value"
          (onValueChange)="pickupTime.onValueChange($event)"
        ></kd-time-picker>
      </div>

      <kd-input-text-area
        label="Catatan Pengiriman"
        placeholder="Instruksi kurir..."
        [rows]="2"
        [value]="note.value"
        (onValueChange)="note.onValueChange($event)"
      ></kd-input-text-area>

      <kd-input-otp
        label="PIN Verifikasi (6 Digit)"
        [length]="6"
        [value]="otp.value"
        (onValueChange)="otp.onValueChange($event)"
      ></kd-input-otp>

      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
        <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Paket Layanan:</span>
        <kd-radio-button name="plan-angular" value="starter" [checked]="values.plan === 'starter'" (onChange)="setPlan('starter')">
          Starter
        </kd-radio-button>
        <kd-radio-button name="plan-angular" value="pro" [checked]="values.plan === 'pro'" (onChange)="setPlan('pro')">
          Pro Business
        </kd-radio-button>
      </div>

      <kd-slider
        label="Batas Berat Maksimal (kg)"
        [min]="5"
        [max]="100"
        [step]="5"
        [showLabel]="true"
        [showValue]="true"
        [value]="maxWeight.value"
        (onValueChange)="maxWeight.onValueChange($event)"
      ></kd-slider>

      <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
        <kd-input-file-input
          label="Invoice (PDF)"
          buttonText="Pilih Berkas"
          placeholder="Belum ada file"
          [fileName]="invoiceFile.value"
          (onFileNameChange)="invoiceFile.onValueChange($event)"
        ></kd-input-file-input>
        <kd-input-file-drop-zone
          label="Manifest (CSV)"
          primaryText="Tarik berkas ke sini"
          browseText="Pilih"
        ></kd-input-file-drop-zone>
        <kd-input-image-uploader
          label="Foto Toko"
          primaryText="Unggah foto"
          chooseText="Pilih Gambar"
        ></kd-input-image-uploader>
        <kd-input-multiple-file-upload
          label="Lampiran Tambahan"
          instruction="Pilih beberapa file"
          browseText="Tambah"
        ></kd-input-multiple-file-upload>
      </div>

      <div class="kd:flex kd:flex-col kd:gap-2">
        <kd-switch-button [checked]="autoNotify.checked" (onCheckedChange)="autoNotify.onCheckedChange($event)">
          Aktifkan notifikasi otomatis
        </kd-switch-button>
        <kd-checkbox
          [checked]="agreeTerms.checked"
          [error]="agreeTerms.error"
          [errorMessage]="agreeTerms.errorMessage"
          (onCheckedChange)="agreeTerms.onCheckedChange($event)"
        >
          Saya menyetujui syarat &amp; ketentuan pengiriman
        </kd-checkbox>
      </div>

      <div class="kd:flex kd:items-center kd:gap-3">
        <kd-button variant="primary" type="submit" data-testid="form-all-submit">Simpan Konfigurasi</kd-button>
        <span data-testid="form-all-status" class="kd:text-xs kd:text-foreground-muted">{{ status }}</span>
      </div>
    </form>
  `,
})
export class AngularFormAllFieldsScenarioComponent implements OnDestroy {
  couriers = COURIERS;
  status = 'Lengkapi field wajib lalu kirim';

  form = createFormController({
    initialValues: {
      storeName: 'Komerce Flagship',
      note: '',
      courier: 'jne',
      otp: '123456',
      pickupDate: '2026-11-26',
      pickupTime: '09:30',
      plan: 'starter',
      agreeTerms: false,
      autoNotify: true,
      maxWeight: 25,
      invoiceFile: '',
      manifestFile: '',
      productImage: '',
      attachments: [] as unknown[],
    },
    rules: {
      storeName: { required: 'Nama toko wajib diisi.' },
      courier: { required: 'Pilih kurir pengiriman.' },
      agreeTerms: { required: 'Anda wajib menyetujui syarat & ketentuan.' },
    },
  });

  values = this.form.getValues();
  storeName = this.form.bindField('storeName');
  note = this.form.bindField('note');
  courier = this.form.bindField('courier');
  otp = this.form.bindField('otp');
  pickupDate = this.form.bindField('pickupDate');
  pickupTime = this.form.bindField('pickupTime');
  maxWeight = this.form.bindField('maxWeight');
  invoiceFile = this.form.bindField('invoiceFile');
  agreeTerms = this.form.bindField('agreeTerms', { type: 'checkbox' });
  autoNotify = this.form.bindField('autoNotify', { type: 'checkbox' });

  get courierLabel(): string {
    return this.couriers.find((c) => c.id === this.courier.value)?.label || '';
  }

  private unsub = this.form.subscribe(() => {
    this.values = this.form.getValues();
    this.storeName = this.form.bindField('storeName');
    this.note = this.form.bindField('note');
    this.courier = this.form.bindField('courier');
    this.otp = this.form.bindField('otp');
    this.pickupDate = this.form.bindField('pickupDate');
    this.pickupTime = this.form.bindField('pickupTime');
    this.maxWeight = this.form.bindField('maxWeight');
    this.invoiceFile = this.form.bindField('invoiceFile');
    this.agreeTerms = this.form.bindField('agreeTerms', { type: 'checkbox' });
    this.autoNotify = this.form.bindField('autoNotify', { type: 'checkbox' });
  });

  setPlan(plan: string) {
    this.form.setValue('plan', plan, { shouldValidate: true });
  }

  async onSubmit(e: Event) {
    e.preventDefault();
    await this.form.handleSubmit(
      (v) => { this.status = `Valid: ${v.storeName} · ${v.courier} · paket ${v.plan} · ${v.maxWeight}kg`; },
      (errors) => { this.status = `Perlu perbaikan: ${Object.keys(errors).join(', ')}`; }
    );
  }

  ngOnDestroy() {
    this.unsub();
    this.form.dispose();
  }
}

export default AngularFormAllFieldsScenarioComponent;

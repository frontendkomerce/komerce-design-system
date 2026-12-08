<script>
import {
  Button,
  Checkbox,
  DatePicker,
  InputDropdown,
  InputDropdownItem,
  InputFileDropZone,
  InputFileInput,
  InputImageUploader,
  InputMultipleFileUpload,
  InputOTP,
  InputText,
  InputTextArea,
  RadioButton,
  Slider,
  SwitchButton,
  TimePicker,
  useForm,
} from '@km-design-system/vue2';

const COURIERS = [
  { id: 'jne', label: 'JNE Reguler' },
  { id: 'sicepat', label: 'SiCepat BEST' },
  { id: 'jnt', label: 'J&T Express' },
];

export default {
  name: 'Vue2FormAllFieldsScenario',
  components: {
    Button,
    Checkbox,
    DatePicker,
    InputDropdown,
    InputDropdownItem,
    InputFileDropZone,
    InputFileInput,
    InputImageUploader,
    InputMultipleFileUpload,
    InputOTP,
    InputText,
    InputTextArea,
    RadioButton,
    Slider,
    SwitchButton,
    TimePicker,
  },
  data() {
    return {
      couriers: COURIERS,
      status: 'Lengkapi field wajib lalu kirim',
      form: useForm({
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
          attachments: [],
        },
        rules: {
          storeName: { required: 'Nama toko wajib diisi.' },
          courier: { required: 'Pilih kurir pengiriman.' },
          agreeTerms: { required: 'Anda wajib menyetujui syarat & ketentuan.' },
        },
      }),
    };
  },
  computed: {
    courierLabel() {
      const found = this.couriers.find((c) => c.id === this.form.values.courier);
      return found ? found.label : '';
    },
  },
  beforeDestroy() {
    this.form.dispose();
  },
  methods: {
    async onSubmit() {
      await this.form.handleSubmit(
        (values) => { this.status = `Valid: ${values.storeName} · ${values.courier} · paket ${values.plan} · ${values.maxWeight}kg`; },
        (errors) => { this.status = `Perlu perbaikan: ${Object.keys(errors).join(', ')}`; }
      );
    },
  },
};
</script>

<template>
  <form data-testid="scenario-form-all-fields" class="kd:flex kd:max-w-2xl kd:flex-col kd:gap-4" novalidate @submit.prevent="onSubmit">
    <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
      <InputText label="Nama Toko" placeholder="Masukkan nama toko" :show-hint="false" v-bind="form.bindField('storeName')" />
      <InputDropdown label="Kurir Utama" placeholder="Pilih kurir" :show-search="false" :display-value="courierLabel" v-bind="form.bindField('courier')">
        <InputDropdownItem v-for="c in couriers" :key="c.id" :value="c.id" :selected="c.id === form.values.courier">{{ c.label }}</InputDropdownItem>
      </InputDropdown>
      <DatePicker label="Tanggal Penjemputan" placeholder="Pilih tanggal" v-bind="form.bindField('pickupDate')" />
      <TimePicker label="Jam Penjemputan" v-bind="form.bindField('pickupTime')" />
    </div>

    <InputTextArea label="Catatan Pengiriman" placeholder="Instruksi kurir..." :rows="2" v-bind="form.bindField('note')" />
    <InputOTP label="PIN Verifikasi (6 Digit)" :length="6" v-bind="form.bindField('otp')" />

    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Paket Layanan:</span>
      <RadioButton v-bind="form.bindField('plan', { type: 'radio', value: 'starter' })">Starter</RadioButton>
      <RadioButton v-bind="form.bindField('plan', { type: 'radio', value: 'pro' })">Pro Business</RadioButton>
    </div>

    <Slider label="Batas Berat Maksimal (kg)" :min="5" :max="100" :step="5" :show-label="true" :show-value="true" v-bind="form.bindField('maxWeight')" />

    <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
      <InputFileInput label="Invoice (PDF)" button-text="Pilih Berkas" placeholder="Belum ada file" v-bind="form.bindField('invoiceFile')" />
      <InputFileDropZone label="Manifest (CSV)" primary-text="Tarik berkas ke sini" browse-text="Pilih" v-bind="form.bindField('manifestFile')" />
      <InputImageUploader label="Foto Toko" primary-text="Unggah foto" choose-text="Pilih Gambar" v-bind="form.bindField('productImage')" />
      <InputMultipleFileUpload label="Lampiran Tambahan" instruction="Pilih beberapa file" browse-text="Tambah" v-bind="form.bindField('attachments')" />
    </div>

    <div class="kd:flex kd:flex-col kd:gap-2">
      <SwitchButton v-bind="form.bindField('autoNotify', { type: 'checkbox' })">Aktifkan notifikasi otomatis</SwitchButton>
      <Checkbox v-bind="form.bindField('agreeTerms', { type: 'checkbox' })">Saya menyetujui syarat & ketentuan pengiriman</Checkbox>
    </div>

    <div class="kd:flex kd:items-center kd:gap-3">
      <Button variant="primary" type="submit" data-testid="form-all-submit">Simpan Konfigurasi</Button>
      <span data-testid="form-all-status" class="kd:text-xs kd:text-foreground-muted">{{ status }}</span>
    </div>
  </form>
</template>

<script setup>
import { computed, ref } from 'vue';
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
} from '@km-design-system/vue3';

const COURIERS = [
  { id: 'jne', label: 'JNE Reguler' },
  { id: 'sicepat', label: 'SiCepat BEST' },
  { id: 'jnt', label: 'J&T Express' },
];

const status = ref('Lengkapi field wajib lalu kirim');

const form = useForm({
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
});

const v = form.values;
const courierLabel = computed(() => COURIERS.find((c) => c.id === v.value.courier)?.label || '');
const field = (name) => { void v.value; return form.bindField(name); };
const checkField = (name) => { void v.value; return form.bindField(name, { type: 'checkbox' }); };
const radioField = (name, opt) => { void v.value; return form.bindField(name, { type: 'radio', value: opt }); };

async function onSubmit() {
  await form.handleSubmit(
    (values) => { status.value = `Valid: ${values.storeName} · ${values.courier} · paket ${values.plan} · ${values.maxWeight}kg`; },
    (errors) => { status.value = `Perlu perbaikan: ${Object.keys(errors).join(', ')}`; }
  );
}
</script>

<template>
  <form data-testid="scenario-form-all-fields" class="kd:flex kd:max-w-2xl kd:flex-col kd:gap-4" novalidate @submit.prevent="onSubmit">
    <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
      <InputText label="Nama Toko" placeholder="Masukkan nama toko" :show-hint="false" v-bind="field('storeName')" />
      <InputDropdown label="Kurir Utama" placeholder="Pilih kurir" :show-search="false" :display-value="courierLabel" v-bind="field('courier')">
        <InputDropdownItem v-for="c in COURIERS" :key="c.id" :value="c.id" :selected="c.id === v.courier">{{ c.label }}</InputDropdownItem>
      </InputDropdown>
      <DatePicker label="Tanggal Penjemputan" placeholder="Pilih tanggal" v-bind="field('pickupDate')" />
      <TimePicker label="Jam Penjemputan" v-bind="field('pickupTime')" />
    </div>

    <InputTextArea label="Catatan Pengiriman" placeholder="Instruksi kurir..." :rows="2" v-bind="field('note')" />
    <InputOTP label="PIN Verifikasi (6 Digit)" :length="6" v-bind="field('otp')" />

    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Paket Layanan:</span>
      <RadioButton v-bind="radioField('plan', 'starter')">Starter</RadioButton>
      <RadioButton v-bind="radioField('plan', 'pro')">Pro Business</RadioButton>
    </div>

    <Slider label="Batas Berat Maksimal (kg)" :min="5" :max="100" :step="5" :show-label="true" :show-value="true" v-bind="field('maxWeight')" />

    <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
      <InputFileInput label="Invoice (PDF)" button-text="Pilih Berkas" placeholder="Belum ada file" v-bind="field('invoiceFile')" />
      <InputFileDropZone label="Manifest (CSV)" primary-text="Tarik berkas ke sini" browse-text="Pilih" v-bind="field('manifestFile')" />
      <InputImageUploader label="Foto Toko" primary-text="Unggah foto" choose-text="Pilih Gambar" v-bind="field('productImage')" />
      <InputMultipleFileUpload label="Lampiran Tambahan" instruction="Pilih beberapa file" browse-text="Tambah" v-bind="field('attachments')" />
    </div>

    <div class="kd:flex kd:flex-col kd:gap-2">
      <SwitchButton v-bind="checkField('autoNotify')">Aktifkan notifikasi otomatis</SwitchButton>
      <Checkbox v-bind="checkField('agreeTerms')">Saya menyetujui syarat & ketentuan pengiriman</Checkbox>
    </div>

    <div class="kd:flex kd:items-center kd:gap-3">
      <Button variant="primary" type="submit" data-testid="form-all-submit">Simpan Konfigurasi</Button>
      <span data-testid="form-all-status" class="kd:text-xs kd:text-foreground-muted">{{ status }}</span>
    </div>
  </form>
</template>

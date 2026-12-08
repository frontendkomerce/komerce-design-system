<script lang="ts">
  import { onDestroy } from 'svelte';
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
    createFormController,
  } from '@km-design-system/svelte';

  const COURIERS = [
    { id: 'jne', label: 'JNE Reguler' },
    { id: 'sicepat', label: 'SiCepat BEST' },
    { id: 'jnt', label: 'J&T Express' },
  ];

  const form = createFormController({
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

  let status = $state('Lengkapi field wajib lalu kirim');
  let tick = $state(0);

  const unsub = form.subscribe(() => {
    tick += 1;
  });

  onDestroy(() => {
    unsub();
    form.dispose();
  });

  let values = $derived.by(() => { void tick; return form.getValues(); });
  let courierLabel = $derived(COURIERS.find((c) => c.id === values.courier)?.label || '');

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    await form.handleSubmit(
      (v) => { status = `Valid: ${v.storeName} · ${v.courier} · paket ${v.plan} · ${v.maxWeight}kg`; },
      (errors) => { status = `Perlu perbaikan: ${Object.keys(errors).join(', ')}`; }
    );
  }
</script>

<form data-testid="scenario-form-all-fields" class="kd:flex kd:max-w-2xl kd:flex-col kd:gap-4" novalidate onsubmit={onSubmit}>
  {#key tick}
    <span class="kd:sr-only">{tick}</span>
  {/key}
  <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
    <InputText label="Nama Toko" placeholder="Masukkan nama toko" showHint={false} {...form.bindField('storeName')} />
    <InputDropdown label="Kurir Utama" placeholder="Pilih kurir" showSearch={false} displayValue={courierLabel} {...form.bindField('courier')}>
      {#each COURIERS as c (c.id)}
        <InputDropdownItem value={c.id} selected={c.id === values.courier}>{c.label}</InputDropdownItem>
      {/each}
    </InputDropdown>
    <DatePicker label="Tanggal Penjemputan" placeholder="Pilih tanggal" {...form.bindField('pickupDate')} />
    <TimePicker label="Jam Penjemputan" {...form.bindField('pickupTime')} />
  </div>

  <InputTextArea label="Catatan Pengiriman" placeholder="Instruksi kurir..." rows={2} {...form.bindField('note')} />
  <InputOTP label="PIN Verifikasi (6 Digit)" length={6} {...form.bindField('otp')} />

  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
    <span class="kd:text-xs kd:font-medium kd:text-foreground-primary">Paket Layanan:</span>
    <RadioButton {...form.bindField('plan', { type: 'radio', value: 'starter' })}>Starter</RadioButton>
    <RadioButton {...form.bindField('plan', { type: 'radio', value: 'pro' })}>Pro Business</RadioButton>
  </div>

  <Slider label="Batas Berat Maksimal (kg)" min={5} max={100} step={5} showLabel={true} showValue={true} {...form.bindField('maxWeight')} />

  <div class="kd:grid kd:grid-cols-1 kd:gap-3 sm:kd:grid-cols-2">
    <InputFileInput label="Invoice (PDF)" buttonText="Pilih Berkas" placeholder="Belum ada file" {...form.bindField('invoiceFile')} />
    <InputFileDropZone label="Manifest (CSV)" primaryText="Tarik berkas ke sini" browseText="Pilih" {...form.bindField('manifestFile')} />
    <InputImageUploader label="Foto Toko" primaryText="Unggah foto" chooseText="Pilih Gambar" {...form.bindField('productImage')} />
    <InputMultipleFileUpload label="Lampiran Tambahan" instruction="Pilih beberapa file" browseText="Tambah" {...form.bindField('attachments')} />
  </div>

  <div class="kd:flex kd:flex-col kd:gap-2">
    <SwitchButton {...form.bindField('autoNotify', { type: 'checkbox' })}>Aktifkan notifikasi otomatis</SwitchButton>
    <Checkbox {...form.bindField('agreeTerms', { type: 'checkbox' })}>Saya menyetujui syarat & ketentuan pengiriman</Checkbox>
  </div>

  <div class="kd:flex kd:items-center kd:gap-3">
    <Button variant="primary" type="submit" data-testid="form-all-submit">Simpan Konfigurasi</Button>
    <span data-testid="form-all-status" class="kd:text-xs kd:text-foreground-muted">{status}</span>
  </div>
</form>

<script lang="ts">
  import { onDestroy } from 'svelte';
  import { Button, InputText, createFormController } from '@km-design-system/svelte';

  const form = createFormController({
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

  let status = $state('Belum dikirim');
  let fullNameField = $state(form.bindField('fullName'));
  let emailField = $state(form.bindField('email'));
  let passwordField = $state(form.bindField('password'));
  let confirmField = $state(form.bindField('confirmPassword'));

  const unsub = form.subscribe(() => {
    fullNameField = form.bindField('fullName');
    emailField = form.bindField('email');
    passwordField = form.bindField('password');
    confirmField = form.bindField('confirmPassword');
  });

  onDestroy(() => {
    unsub();
    form.dispose();
  });

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    await form.handleSubmit(
      (values) => { status = `Terkirim: ${values.fullName} (${values.email})`; },
      (errors) => { status = `Validasi gagal (${Object.keys(errors).length} field)`; }
    );
  }

  function onReset() {
    form.reset();
    status = 'Form direset';
  }
</script>

<form data-testid="scenario-form-basic" class="kd:flex kd:max-w-md kd:flex-col kd:gap-3" novalidate onsubmit={onSubmit}>
  <InputText label="Nama Lengkap" placeholder="Budi Santoso" hint="Minimal 3 karakter." {...fullNameField} />
  <InputText type="email" label="Email Kerja" placeholder="budi@komerce.id" showHint={false} {...emailField} />
  <InputText type="password" label="Kata Sandi" placeholder="Minimal 6 karakter" showHint={false} {...passwordField} />
  <InputText type="password" label="Konfirmasi Kata Sandi" placeholder="Ulangi kata sandi" showHint={false} {...confirmField} />
  <div class="kd:flex kd:items-center kd:gap-2">
    <Button variant="primary" type="submit" data-testid="form-basic-submit">Daftar Akun</Button>
    <Button variant="secondary" type="button" data-testid="form-basic-reset" onClick={onReset}>Reset</Button>
  </div>
  <p data-testid="form-basic-status" class="kd:text-xs kd:text-foreground-muted">Status: {status}</p>
</form>

import React, { useState } from 'react';
import { Button, InputText, useForm } from '@km-design-system/react';

export default function ReactFormBasicScenario() {
  const [status, setStatus] = useState('Belum dikirim');

  const form = useForm({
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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await form.handleSubmit(
      (values) => setStatus(`Terkirim: ${values.fullName} (${values.email})`),
      (errors) => setStatus(`Validasi gagal (${Object.keys(errors).length} field)`)
    );
  };

  return (
    <form data-testid="scenario-form-basic" onSubmit={onSubmit} className="kd:flex kd:max-w-md kd:flex-col kd:gap-3" noValidate>
      <InputText
        label="Nama Lengkap"
        placeholder="Budi Santoso"
        hint="Minimal 3 karakter."
        {...form.bindField('fullName')}
      />
      <InputText
        type="email"
        label="Email Kerja"
        placeholder="budi@komerce.id"
        showHint={false}
        {...form.bindField('email')}
      />
      <InputText
        type="password"
        label="Kata Sandi"
        placeholder="Minimal 6 karakter"
        showHint={false}
        {...form.bindField('password')}
      />
      <InputText
        type="password"
        label="Konfirmasi Kata Sandi"
        placeholder="Ulangi kata sandi"
        showHint={false}
        {...form.bindField('confirmPassword')}
      />
      <div className="kd:flex kd:items-center kd:gap-2">
        <Button variant="primary" type="submit" data-testid="form-basic-submit">
          Daftar Akun
        </Button>
        <Button
          variant="secondary"
          type="button"
          data-testid="form-basic-reset"
          onClick={() => {
            form.reset();
            setStatus('Form direset');
          }}
        >
          Reset
        </Button>
      </div>
      <p data-testid="form-basic-status" className="kd:text-xs kd:text-foreground-muted">
        Status: {status}
      </p>
    </form>
  );
}

<script setup>
import { computed, ref } from 'vue';
import { Button, InputText, useForm } from '@km-design-system/vue3';

const status = ref('Belum dikirim');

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

const fullNameField = computed(() => { void form.values.value; return form.bindField('fullName'); });
const emailField = computed(() => { void form.values.value; return form.bindField('email'); });
const passwordField = computed(() => { void form.values.value; return form.bindField('password'); });
const confirmField = computed(() => { void form.values.value; return form.bindField('confirmPassword'); });

async function onSubmit() {
  await form.handleSubmit(
    (values) => { status.value = `Terkirim: ${values.fullName} (${values.email})`; },
    (errors) => { status.value = `Validasi gagal (${Object.keys(errors).length} field)`; }
  );
}

function onReset() {
  form.reset();
  status.value = 'Form direset';
}
</script>

<template>
  <form data-testid="scenario-form-basic" class="kd:flex kd:max-w-md kd:flex-col kd:gap-3" novalidate @submit.prevent="onSubmit">
    <InputText label="Nama Lengkap" placeholder="Budi Santoso" hint="Minimal 3 karakter." v-bind="fullNameField" />
    <InputText type="email" label="Email Kerja" placeholder="budi@komerce.id" :show-hint="false" v-bind="emailField" />
    <InputText type="password" label="Kata Sandi" placeholder="Minimal 6 karakter" :show-hint="false" v-bind="passwordField" />
    <InputText type="password" label="Konfirmasi Kata Sandi" placeholder="Ulangi kata sandi" :show-hint="false" v-bind="confirmField" />
    <div class="kd:flex kd:items-center kd:gap-2">
      <Button variant="primary" type="submit" data-testid="form-basic-submit">Daftar Akun</Button>
      <Button variant="secondary" type="button" data-testid="form-basic-reset" @click="onReset">Reset</Button>
    </div>
    <p data-testid="form-basic-status" class="kd:text-xs kd:text-foreground-muted">Status: {{ status }}</p>
  </form>
</template>

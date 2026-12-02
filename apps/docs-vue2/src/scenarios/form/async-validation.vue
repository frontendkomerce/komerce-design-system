<script>
import { Button, InputText, useForm } from '@komerce-design/vue2';

const TAKEN_USERNAMES = new Set(['admin', 'komerce', 'root']);

export default {
  name: 'Vue2FormAsyncValidationScenario',
  components: { Button, InputText },
  data() {
    const pushLog = (msg) => {
      this.logs = [msg, ...this.logs].slice(0, 5);
    };
    return {
      status: 'Siap memeriksa',
      logs: [],
      form: useForm({
        initialValues: { username: '', coupon: '' },
        rules: {
          username: {
            required: 'Username wajib diisi.',
            minLength: { value: 3, message: 'Username minimal 3 karakter.' },
            debounceMs: 200,
            asyncValidate: (val, signal) =>
              new Promise((resolve) => {
                pushLog(`Cek async: "${val}"`);
                const timer = setTimeout(() => {
                  if (signal.aborted) return resolve(null);
                  const taken = TAKEN_USERNAMES.has(val.trim().toLowerCase());
                  pushLog(taken ? `Ditolak: "${val}" sudah dipakai` : `Tersedia: "${val}"`);
                  resolve(taken ? `Username "${val}" sudah digunakan.` : null);
                }, 220);
                signal.addEventListener('abort', () => {
                  clearTimeout(timer);
                  pushLog(`Dibatalkan (AbortSignal): "${val}"`);
                  resolve(null);
                });
              }),
          },
        },
      }),
    };
  },
  beforeDestroy() {
    this.form.dispose();
  },
  methods: {
    async onSubmit() {
      await this.form.handleSubmit(
        (values) => { this.status = `Username "${values.username}" valid & tersimpan`; },
        (errors) => { this.status = `Gagal: ${Object.values(errors).join(', ')}`; }
      );
    },
    triggerServerError() {
      this.form.setErrors({ coupon: 'Kode kupon sudah kedaluwarsa di server.' }, { merge: true });
      this.status = 'Server error disuntikkan via setErrors';
    },
    clearErrors() {
      this.form.setErrors({});
      this.status = 'Semua error dibersihkan';
    },
  },
};
</script>

<template>
  <div data-testid="scenario-form-async" class="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
    <form class="kd:flex kd:flex-col kd:gap-3" novalidate @submit.prevent="onSubmit">
      <InputText label="Username" placeholder="Coba ketik: admin atau budi_shop" hint="Nama 'admin' dan 'komerce' sudah dipakai." v-bind="form.bindField('username')" />
      <InputText label="Kode Kupon (Opsional)" placeholder="PROMO2026" :show-hint="false" v-bind="form.bindField('coupon')" />
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
        <Button variant="primary" type="submit" data-testid="form-async-submit">Simpan</Button>
        <Button variant="secondary" type="button" data-testid="form-async-server-err" :on-click="triggerServerError">Simulasi Server Error</Button>
        <Button variant="secondary" type="button" data-testid="form-async-clear-err" :on-click="clearErrors">Bersihkan Error</Button>
      </div>
    </form>
    <p data-testid="form-async-status" class="kd:text-xs kd:text-foreground-muted">Status: {{ status }}</p>
    <div data-testid="form-async-log" class="kd:rounded-md kd:border kd:border-border-subtle kd:bg-surface-subtle kd:p-2 kd:text-xs kd:text-foreground-muted">
      {{ logs.length === 0 ? 'Log async: belum ada permintaan.' : logs.join(' · ') }}
    </div>
  </div>
</template>

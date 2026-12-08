<script lang="ts">
  import { onDestroy } from 'svelte';
  import { Button, InputText, createFormController } from '@km-design-system/svelte';

  const TAKEN_USERNAMES = new Set(['admin', 'komerce', 'root']);

  let status = $state('Siap memeriksa');
  let logs = $state<string[]>([]);
  const pushLog = (msg: string) => { logs = [msg, ...logs].slice(0, 5); };

  const form = createFormController({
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
  });

  let usernameField = $state(form.bindField('username'));
  let couponField = $state(form.bindField('coupon'));

  const unsub = form.subscribe(() => {
    usernameField = form.bindField('username');
    couponField = form.bindField('coupon');
  });

  onDestroy(() => {
    unsub();
    form.dispose();
  });

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    await form.handleSubmit(
      (values) => { status = `Username "${values.username}" valid & tersimpan`; },
      (errors) => { status = `Gagal: ${Object.values(errors).join(', ')}`; }
    );
  }

  function triggerServerError() {
    form.setErrors({ coupon: 'Kode kupon sudah kedaluwarsa di server.' }, { merge: true });
    status = 'Server error disuntikkan via setErrors';
  }

  function clearErrors() {
    form.setErrors({});
    status = 'Semua error dibersihkan';
  }
</script>

<div data-testid="scenario-form-async" class="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
  <form class="kd:flex kd:flex-col kd:gap-3" novalidate onsubmit={onSubmit}>
    <InputText label="Username" placeholder="Coba ketik: admin atau budi_shop" hint="Nama 'admin' dan 'komerce' sudah dipakai." {...usernameField} />
    <InputText label="Kode Kupon (Opsional)" placeholder="PROMO2026" showHint={false} {...couponField} />
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <Button variant="primary" type="submit" data-testid="form-async-submit">Simpan</Button>
      <Button variant="secondary" type="button" data-testid="form-async-server-err" onClick={triggerServerError}>Simulasi Server Error</Button>
      <Button variant="secondary" type="button" data-testid="form-async-clear-err" onClick={clearErrors}>Bersihkan Error</Button>
    </div>
  </form>
  <p data-testid="form-async-status" class="kd:text-xs kd:text-foreground-muted">Status: {status}</p>
  <div data-testid="form-async-log" class="kd:rounded-md kd:border kd:border-border-subtle kd:bg-surface-subtle kd:p-2 kd:text-xs kd:text-foreground-muted">
    {logs.length === 0 ? 'Log async: belum ada permintaan.' : logs.join(' · ')}
  </div>
</div>

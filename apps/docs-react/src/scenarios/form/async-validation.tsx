import React, { useState } from 'react';
import { Button, InputText, useForm } from '@km-design-system/react';

const TAKEN_USERNAMES = new Set(['admin', 'komerce', 'root']);

export default function ReactFormAsyncValidationScenario() {
  const [status, setStatus] = useState('Siap memeriksa');
  const [logs, setLogs] = useState<string[]>([]);

  const pushLog = (msg: string) => setLogs((prev) => [msg, ...prev].slice(0, 5));

  const form = useForm({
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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await form.handleSubmit(
      (values) => setStatus(`Username "${values.username}" valid & tersimpan`),
      (errors) => setStatus(`Gagal: ${Object.values(errors).join(', ')}`)
    );
  };

  return (
    <div data-testid="scenario-form-async" className="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
      <form onSubmit={onSubmit} className="kd:flex kd:flex-col kd:gap-3" noValidate>
        <InputText
          label="Username"
          placeholder="Coba ketik: admin atau budi_shop"
          hint="Nama 'admin' dan 'komerce' sudah dipakai."
          {...form.bindField('username')}
        />
        <InputText
          label="Kode Kupon (Opsional)"
          placeholder="PROMO2026"
          showHint={false}
          {...form.bindField('coupon')}
        />
        <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
          <Button variant="primary" type="submit" data-testid="form-async-submit">
            Simpan
          </Button>
          <Button
            variant="secondary"
            type="button"
            data-testid="form-async-server-err"
            onClick={() => {
              form.setErrors({ coupon: 'Kode kupon sudah kedaluwarsa di server.' }, { merge: true });
              setStatus('Server error disuntikkan via setErrors');
            }}
          >
            Simulasi Server Error
          </Button>
          <Button
            variant="secondary"
            type="button"
            data-testid="form-async-clear-err"
            onClick={() => {
              form.setErrors({});
              setStatus('Semua error dibersihkan');
            }}
          >
            Bersihkan Error
          </Button>
        </div>
      </form>

      <p data-testid="form-async-status" className="kd:text-xs kd:text-foreground-muted">
        Status: {status}
      </p>
      <div data-testid="form-async-log" className="kd:rounded-md kd:border kd:border-border-subtle kd:bg-surface-subtle kd:p-2 kd:text-xs kd:text-foreground-muted">
        {logs.length === 0 ? 'Log async: belum ada permintaan.' : logs.join(' · ')}
      </div>
    </div>
  );
}

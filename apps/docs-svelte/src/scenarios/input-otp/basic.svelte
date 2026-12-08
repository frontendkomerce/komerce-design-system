<script lang="ts">
  import { InputOTP } from '@km-design-system/svelte';

  let code = $state('');
</script>

<div class="kd:flex kd:flex-col kd:gap-3">
  <InputOTP
    label="Kode Verifikasi OTP"
    hint="Masukkan 6 digit kode dari SMS."
    length={6}
    value={code}
    onValueChange={(v) => (code = v)}
  />
  <span data-testid="otp-value" class="kd:text-sm kd:text-foreground-muted">
    Kode: {code || '(kosong)'}
  </span>
</div>

<script>
import { InputOTP } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputOTPBasicScenario',
  components: { InputOTP },
  data() {
    return { code: '' };
  },
  methods: {
    onValueChange(v) {
      this.code = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <InputOTP
      label="Kode Verifikasi OTP"
      hint="Masukkan 6 digit kode dari SMS."
      :length="6"
      :value="code"
      @value-change="onValueChange"
    />
    <span data-testid="otp-value" class="kd:text-sm kd:text-foreground-muted">
      Kode: {{ code || '(kosong)' }}
    </span>
  </div>
</template>

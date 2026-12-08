<script setup>
import { ref } from 'vue';
import { InputOTP } from '@km-design-system/vue3';

const code = ref('');
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <InputOTP
      label="Kode Verifikasi OTP"
      hint="Masukkan 6 digit kode dari SMS."
      :length="6"
      :value="code"
      @value-change="(v) => (code = v)"
    />
    <span data-testid="otp-value" class="kd:text-sm kd:text-foreground-muted">
      Kode: {{ code || '(kosong)' }}
    </span>
  </div>
</template>

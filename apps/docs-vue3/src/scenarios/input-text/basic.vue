<script setup>
import { ref } from 'vue';
import { InputText } from '@km-design-system/vue3';

const value = ref('');
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <InputText
      label="Nama Toko"
      placeholder="Masukkan nama toko"
      hint="Ditampilkan pada resi pengiriman."
      :value="value"
      @value-change="(v) => (value = v)"
    />
    <span data-testid="input-text-value" class="kd:text-sm kd:text-foreground-muted">
      Nilai: {{ value || '(kosong)' }}
    </span>
  </div>
</template>

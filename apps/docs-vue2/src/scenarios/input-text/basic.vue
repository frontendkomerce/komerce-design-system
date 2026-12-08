<script>
import { InputText } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputTextBasicScenario',
  components: { InputText },
  data() {
    return { value: '' };
  },
  methods: {
    onValueChange(v) {
      this.value = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <InputText
      label="Nama Toko"
      placeholder="Masukkan nama toko"
      hint="Ditampilkan pada resi pengiriman."
      :value="value"
      @value-change="onValueChange"
    />
    <span data-testid="input-text-value" class="kd:text-sm kd:text-foreground-muted">
      Nilai: {{ value || '(kosong)' }}
    </span>
  </div>
</template>

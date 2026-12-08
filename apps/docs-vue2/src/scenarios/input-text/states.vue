<script>
import { InputText } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputTextStatesScenario',
  components: { InputText },
  data() {
    return { sku: 'KMC-2026' };
  },
};
</script>

<template>
  <div data-testid="scenario-input-text-states" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
    <InputText label="Kode SKU (Ikon & Counter)" :show-left-icon="true" :show-character-count="true" :max-length="32" hint="Huruf besar dan angka." :value="sku" @value-change="sku = $event" />
    <InputText label="Validasi Async" :validating="true" value="toko_baru" hint="Memeriksa ketersediaan nama..." />
    <InputText label="State Error" :error="true" error-message="Email sudah terdaftar." value="budi@komerce.id" />
    <InputText label="Nonaktif & Hanya Baca" :disabled="true" value="ID-LOCKED-001" hint="Tidak dapat diubah." />
  </div>
</template>

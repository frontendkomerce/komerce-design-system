<script setup>
import { ref } from 'vue';
import { InputText } from '@km-design-system/vue3';

const price = ref('150000');
const phone = ref('81234567890');
const weight = ref('2.5');
const subdomain = ref('tokomaju');
</script>

<template>
  <div data-testid="scenario-input-text-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
    <InputText label="Harga Produk" type="number" prefix="Rp" suffix="IDR" placeholder="0" :show-hint="false" :value="price" @value-change="(v) => (price = v)" />
    <InputText label="Nomor WhatsApp" type="tel" prefix="+62" placeholder="812xxxx" :show-hint="false" :value="phone" @value-change="(v) => (phone = v)" />
    <InputText label="Berat Paket" type="number" suffix="kg" placeholder="0" :show-hint="false" :value="weight" @value-change="(v) => (weight = v)" />
    <InputText label="Alamat Toko (Addon)" affix-variant="addon" prefix="https://" suffix=".komerce.id" placeholder="namatoko" :show-hint="false" :value="subdomain" @value-change="(v) => (subdomain = v)" />
  </div>
</template>

<script>
import { InputText } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputTextAffixScenario',
  components: { InputText },
  data() {
    return {
      price: '150000',
      phone: '81234567890',
      weight: '2.5',
      subdomain: 'tokomaju',
    };
  },
};
</script>

<template>
  <div data-testid="scenario-input-text-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
    <InputText label="Harga Produk" type="number" prefix="Rp" suffix="IDR" placeholder="0" :show-hint="false" :value="price" @value-change="price = $event" />
    <InputText label="Nomor WhatsApp" type="tel" prefix="+62" placeholder="812xxxx" :show-hint="false" :value="phone" @value-change="phone = $event" />
    <InputText label="Berat Paket" type="number" suffix="kg" placeholder="0" :show-hint="false" :value="weight" @value-change="weight = $event" />
    <InputText label="Alamat Toko (Addon)" affix-variant="addon" prefix="https://" suffix=".komerce.id" placeholder="namatoko" :show-hint="false" :value="subdomain" @value-change="subdomain = $event" />
  </div>
</template>

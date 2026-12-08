<script lang="ts">
  import { InputText } from '@km-design-system/svelte';

  let price = $state('150000');
  let phone = $state('81234567890');
  let weight = $state('2.5');
  let subdomain = $state('tokomaju');
</script>

<div data-testid="scenario-input-text-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
  <InputText label="Harga Produk" type="number" prefix="Rp" suffix="IDR" placeholder="0" showHint={false} value={price} onValueChange={(v) => (price = v)} />
  <InputText label="Nomor WhatsApp" type="tel" prefix="+62" placeholder="812xxxx" showHint={false} value={phone} onValueChange={(v) => (phone = v)} />
  <InputText label="Berat Paket" type="number" suffix="kg" placeholder="0" showHint={false} value={weight} onValueChange={(v) => (weight = v)} />
  <InputText label="Alamat Toko (Addon)" affixVariant="addon" prefix="https://" suffix=".komerce.id" placeholder="namatoko" showHint={false} value={subdomain} onValueChange={(v) => (subdomain = v)} />
</div>

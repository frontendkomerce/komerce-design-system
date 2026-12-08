<script lang="ts">
  import { InputText } from '@km-design-system/svelte';

  let sku = $state('KMC-2026');
</script>

<div data-testid="scenario-input-text-states" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
  <InputText label="Kode SKU (Ikon & Counter)" showLeftIcon={true} showCharacterCount={true} maxLength={32} hint="Huruf besar dan angka." value={sku} onValueChange={(v) => (sku = v)} />
  <InputText label="Validasi Async" validating={true} value="toko_baru" hint="Memeriksa ketersediaan nama..." />
  <InputText label="State Error" error={true} errorMessage="Email sudah terdaftar." value="budi@komerce.id" />
  <InputText label="Nonaktif & Hanya Baca" disabled={true} value="ID-LOCKED-001" hint="Tidak dapat diubah." />
</div>

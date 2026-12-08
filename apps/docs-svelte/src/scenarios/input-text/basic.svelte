<script lang="ts">
  import { InputText } from '@km-design-system/svelte';

  let value = $state('');
</script>

<div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
  <InputText
    label="Nama Toko"
    placeholder="Masukkan nama toko"
    hint="Ditampilkan pada resi pengiriman."
    {value}
    onValueChange={(v) => (value = v)}
  />
  <span data-testid="input-text-value" class="kd:text-sm kd:text-foreground-muted">
    Nilai: {value || '(kosong)'}
  </span>
</div>

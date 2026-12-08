<script lang="ts">
  import { InputDropdown, InputDropdownItem } from '@km-design-system/svelte';

  const couriers = [
    { id: 'jne', label: 'JNE Reguler' },
    { id: 'sicepat', label: 'SiCepat Express' },
    { id: 'jnt', label: 'J&T Express' },
  ];
  let selected = $state('jne');
  let currentLabel = $derived(couriers.find((c) => c.id === selected)?.label || '');
</script>

<div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
  <InputDropdown
    label="Kurir Pengiriman"
    placeholder="Pilih kurir"
    showSearch={false}
    value={selected}
    displayValue={currentLabel}
    onValueChange={(v) => (selected = v)}
  >
    {#each couriers as c (c.id)}
      <InputDropdownItem value={c.id} selected={c.id === selected}>
        {c.label}
      </InputDropdownItem>
    {/each}
  </InputDropdown>
  <span data-testid="dropdown-value" class="kd:text-sm kd:text-foreground-muted">
    Terpilih: {selected}
  </span>
</div>

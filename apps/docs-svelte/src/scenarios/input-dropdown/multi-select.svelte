<script lang="ts">
  import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/svelte';

  const COURIERS = [
    { value: 'jne', label: 'JNE Express' },
    { value: 'jnt', label: 'J&T Express' },
    { value: 'sicepat', label: 'SiCepat' },
    { value: 'anteraja', label: 'AnterAja' },
    { value: 'ninja', label: 'Ninja Xpress' },
  ];

  let selected = $state(['jne', 'jnt']);
  let query = $state('');
  let filtered = $derived(getDropdownOptions(COURIERS, query, selected, 3));
  let displayValues = $derived(
    selected.map((v) => ({
      value: v,
      label: COURIERS.find((c) => c.value === v)?.label || v,
    }))
  );
</script>

<div data-testid="scenario-input-dropdown-multi-select" class="kd:max-w-sm">
  <InputDropdown
    label="Kurir Pengiriman (Multi-Select, max 3)"
    placeholder="Pilih kurir"
    multiple={true}
    maxSelected={3}
    maxSelectedHint="Maksimal 3 kurir dapat dipilih."
    showSearch={true}
    searchPlaceholder="Cari kurir..."
    searchQuery={query}
    values={selected}
    {displayValues}
    onSearchChange={(q) => (query = q)}
    onValuesChange={(vals) => (selected = vals)}
  >
    {#each filtered as item (item.value)}
      <InputDropdownItem value={item.value} multiple={true} selected={item.selected} disabled={item.disabled}>{item.label}</InputDropdownItem>
    {/each}
  </InputDropdown>
</div>

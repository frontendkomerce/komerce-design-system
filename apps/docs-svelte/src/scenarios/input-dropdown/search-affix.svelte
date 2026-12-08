<script lang="ts">
  import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/svelte';

  const WAREHOUSES = [
    { value: 'jkt', label: 'Jakarta Barat — Hub Utama' },
    { value: 'bdg', label: 'Bandung — Hub Jawa Barat' },
    { value: 'sby', label: 'Surabaya — Hub Jawa Timur' },
    { value: 'pbg', label: 'Purbalingga — Komerce HQ' },
  ];

  let selected = $state('pbg');
  let query = $state('');
  let filtered = $derived(getDropdownOptions(WAREHOUSES, query, selected));
  let currentLabel = $derived(WAREHOUSES.find((w) => w.value === selected)?.label || '');
</script>

<div data-testid="scenario-input-dropdown-search-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
  <InputDropdown label="Gudang Pengiriman (Search + Prefix)" prefix="Gudang:" placeholder="Pilih gudang" showSearch={true} searchPlaceholder="Cari kota..." searchQuery={query} value={selected} displayValue={currentLabel} onSearchChange={(q) => (query = q)} onValueChange={(v) => (selected = v)}>
    {#each filtered as item (item.value)}
      <InputDropdownItem value={item.value} selected={item.selected}>{item.label}</InputDropdownItem>
    {/each}
  </InputDropdown>
  <InputDropdown label="Kurir (Error)" placeholder="Pilih kurir" showSearch={false} error={true} errorMessage="Kurir wajib dipilih." />
</div>

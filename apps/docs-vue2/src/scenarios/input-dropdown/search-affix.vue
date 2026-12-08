<script>
import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/vue2';

const WAREHOUSES = [
  { value: 'jkt', label: 'Jakarta Barat — Hub Utama' },
  { value: 'bdg', label: 'Bandung — Hub Jawa Barat' },
  { value: 'sby', label: 'Surabaya — Hub Jawa Timur' },
  { value: 'pbg', label: 'Purbalingga — Komerce HQ' },
];

export default {
  name: 'Vue2InputDropdownSearchAffixScenario',
  components: { InputDropdown, InputDropdownItem },
  data() {
    return { selected: 'pbg', query: '' };
  },
  computed: {
    filtered() {
      return getDropdownOptions(WAREHOUSES, this.query, this.selected);
    },
    currentLabel() {
      const found = WAREHOUSES.find((w) => w.value === this.selected);
      return found ? found.label : '';
    },
  },
};
</script>

<template>
  <div data-testid="scenario-input-dropdown-search-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
    <InputDropdown label="Gudang Pengiriman (Search + Prefix)" prefix="Gudang:" placeholder="Pilih gudang" :show-search="true" search-placeholder="Cari kota..." :search-query="query" :value="selected" :display-value="currentLabel" @search-change="query = $event" @value-change="selected = $event">
      <InputDropdownItem v-for="item in filtered" :key="item.value" :value="item.value" :selected="item.selected">{{ item.label }}</InputDropdownItem>
    </InputDropdown>
    <InputDropdown label="Kurir (Error)" placeholder="Pilih kurir" :show-search="false" :error="true" error-message="Kurir wajib dipilih." />
  </div>
</template>

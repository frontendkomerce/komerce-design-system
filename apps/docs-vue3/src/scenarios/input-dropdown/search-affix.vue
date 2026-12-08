<script setup>
import { computed, ref } from 'vue';
import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/vue3';

const WAREHOUSES = [
  { value: 'jkt', label: 'Jakarta Barat — Hub Utama' },
  { value: 'bdg', label: 'Bandung — Hub Jawa Barat' },
  { value: 'sby', label: 'Surabaya — Hub Jawa Timur' },
  { value: 'pbg', label: 'Purbalingga — Komerce HQ' },
];

const selected = ref('pbg');
const query = ref('');
const filtered = computed(() => getDropdownOptions(WAREHOUSES, query.value, selected.value));
const currentLabel = computed(() => WAREHOUSES.find((w) => w.value === selected.value)?.label || '');
</script>

<template>
  <div data-testid="scenario-input-dropdown-search-affix" class="kd:grid kd:max-w-2xl kd:grid-cols-1 kd:gap-4 sm:kd:grid-cols-2">
    <InputDropdown label="Gudang Pengiriman (Search + Prefix)" prefix="Gudang:" placeholder="Pilih gudang" :show-search="true" search-placeholder="Cari kota..." :search-query="query" :value="selected" :display-value="currentLabel" @search-change="(q) => (query = q)" @value-change="(v) => (selected = v)">
      <InputDropdownItem v-for="item in filtered" :key="item.value" :value="item.value" :selected="item.selected">{{ item.label }}</InputDropdownItem>
    </InputDropdown>
    <InputDropdown label="Kurir (Error)" placeholder="Pilih kurir" :show-search="false" :error="true" error-message="Kurir wajib dipilih." />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/vue3';

const COURIERS = [
  { value: 'jne', label: 'JNE Express' },
  { value: 'jnt', label: 'J&T Express' },
  { value: 'sicepat', label: 'SiCepat' },
  { value: 'anteraja', label: 'AnterAja' },
  { value: 'ninja', label: 'Ninja Xpress' },
];

const selected = ref(['jne', 'jnt']);
const query = ref('');
const filtered = computed(() => getDropdownOptions(COURIERS, query.value, selected.value, 3));
const displayValues = computed(() =>
  selected.value.map((v) => ({
    value: v,
    label: COURIERS.find((c) => c.value === v)?.label || v,
  }))
);
</script>

<template>
  <div data-testid="scenario-input-dropdown-multi-select" class="kd:max-w-sm">
    <InputDropdown
      label="Kurir Pengiriman (Multi-Select, max 3)"
      placeholder="Pilih kurir"
      :multiple="true"
      :max-selected="3"
      max-selected-hint="Maksimal 3 kurir dapat dipilih."
      :show-search="true"
      search-placeholder="Cari kurir..."
      :search-query="query"
      :values="selected"
      :display-values="displayValues"
      @search-change="(q) => (query = q)"
      @values-change="(vals) => (selected = vals)"
    >
      <InputDropdownItem v-for="item in filtered" :key="item.value" :value="item.value" :multiple="true" :selected="item.selected" :disabled="item.disabled">
        {{ item.label }}
      </InputDropdownItem>
    </InputDropdown>
  </div>
</template>

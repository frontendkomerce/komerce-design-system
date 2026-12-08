<script>
import { InputDropdown, InputDropdownItem, getDropdownOptions } from '@km-design-system/vue2';

const COURIERS = [
  { value: 'jne', label: 'JNE Express' },
  { value: 'jnt', label: 'J&T Express' },
  { value: 'sicepat', label: 'SiCepat' },
  { value: 'anteraja', label: 'AnterAja' },
  { value: 'ninja', label: 'Ninja Xpress' },
];

export default {
  name: 'Vue2InputDropdownMultiSelectScenario',
  components: { InputDropdown, InputDropdownItem },
  data() {
    return { selected: ['jne', 'jnt'], query: '' };
  },
  computed: {
    filtered() {
      return getDropdownOptions(COURIERS, this.query, this.selected, 3);
    },
    displayValues() {
      return this.selected.map((v) => {
        const found = COURIERS.find((c) => c.value === v);
        return { value: v, label: found ? found.label : v };
      });
    },
  },
};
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
      @search-change="query = $event"
      @values-change="selected = $event"
    >
      <InputDropdownItem v-for="item in filtered" :key="item.value" :value="item.value" :multiple="true" :selected="item.selected" :disabled="item.disabled">
        {{ item.label }}
      </InputDropdownItem>
    </InputDropdown>
  </div>
</template>

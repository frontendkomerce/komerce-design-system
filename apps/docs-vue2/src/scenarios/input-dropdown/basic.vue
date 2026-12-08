<script>
import { InputDropdown, InputDropdownItem } from '@km-design-system/vue2';

export default {
  name: 'Vue2InputDropdownBasicScenario',
  components: { InputDropdown, InputDropdownItem },
  data() {
    return {
      couriers: [
        { id: 'jne', label: 'JNE Reguler' },
        { id: 'sicepat', label: 'SiCepat Express' },
        { id: 'jnt', label: 'J&T Express' },
      ],
      selected: 'jne',
    };
  },
  computed: {
    currentLabel() {
      const found = this.couriers.find((c) => c.id === this.selected);
      return found ? found.label : '';
    },
  },
  methods: {
    onValueChange(v) {
      this.selected = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <InputDropdown
      label="Kurir Pengiriman"
      placeholder="Pilih kurir"
      :show-search="false"
      :value="selected"
      :display-value="currentLabel"
      @value-change="onValueChange"
    >
      <InputDropdownItem
        v-for="c in couriers"
        :key="c.id"
        :value="c.id"
        :selected="c.id === selected"
      >
        {{ c.label }}
      </InputDropdownItem>
    </InputDropdown>
    <span data-testid="dropdown-value" class="kd:text-sm kd:text-foreground-muted">
      Terpilih: {{ selected }}
    </span>
  </div>
</template>

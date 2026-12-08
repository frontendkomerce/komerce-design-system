<script setup>
import { computed, ref } from 'vue';
import { InputDropdown, InputDropdownItem } from '@km-design-system/vue3';

const couriers = [
  { id: 'jne', label: 'JNE Reguler' },
  { id: 'sicepat', label: 'SiCepat Express' },
  { id: 'jnt', label: 'J&T Express' },
];
const selected = ref('jne');
const currentLabel = computed(() => couriers.find((c) => c.id === selected.value)?.label || '');
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <InputDropdown
      label="Kurir Pengiriman"
      placeholder="Pilih kurir"
      :show-search="false"
      :value="selected"
      :display-value="currentLabel"
      @value-change="(v) => (selected = v)"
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

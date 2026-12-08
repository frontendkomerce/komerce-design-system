<script setup>
import { computed, ref } from 'vue';
import { Checkbox } from '@km-design-system/vue3';

const itemA = ref(true);
const itemB = ref(false);
const allChecked = computed(() => itemA.value && itemB.value);
const someChecked = computed(() => (itemA.value || itemB.value) && !allChecked.value);

function toggleAll(next) {
  itemA.value = next;
  itemB.value = next;
}
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Checkbox :checked="allChecked" :indeterminate="someChecked" @checked-change="toggleAll">
      Pilih semua kurir
    </Checkbox>
    <div class="kd:flex kd:flex-col kd:gap-2 kd:pl-6">
      <Checkbox :checked="itemA" @checked-change="(v) => (itemA = v)">
        JNE Reguler
      </Checkbox>
      <Checkbox :checked="itemB" @checked-change="(v) => (itemB = v)">
        SiCepat Reguler
      </Checkbox>
    </div>
  </div>
</template>

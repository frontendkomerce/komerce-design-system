<script>
import { Checkbox } from '@km-design-system/vue2';

export default {
  name: 'Vue2CheckboxIndeterminateScenario',
  components: { Checkbox },
  data() {
    return { itemA: true, itemB: false };
  },
  computed: {
    allChecked() {
      return this.itemA && this.itemB;
    },
    someChecked() {
      return (this.itemA || this.itemB) && !this.allChecked;
    },
  },
  methods: {
    toggleAll(next) {
      this.itemA = next;
      this.itemB = next;
    },
  },
};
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

<script>
import { Checkbox } from '@km-design-system/vue2';

export default {
  name: 'Vue2CheckboxBasicScenario',
  components: { Checkbox },
  data() {
    return { checked: false };
  },
  methods: {
    onCheckedChange(next) {
      this.checked = next;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Checkbox :checked="checked" @checked-change="onCheckedChange">
      Setuju syarat &amp; ketentuan
    </Checkbox>
    <span data-testid="checkbox-status" class="kd:text-sm kd:text-foreground-muted">
      Status: {{ checked ? 'Tercentang' : 'Belum dicentang' }}
    </span>
  </div>
</template>

<script>
import { RadioButton } from '@km-design-system/vue2';

export default {
  name: 'Vue2RadioButtonBasicScenario',
  components: { RadioButton },
  data() {
    return { courier: 'jne' };
  },
  methods: {
    selectCourier(val) {
      this.courier = val;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <div class="kd:flex kd:flex-col kd:gap-2">
      <RadioButton name="courier-vue2" value="jne" :checked="courier === 'jne'" @change="selectCourier">
        JNE Reguler
      </RadioButton>
      <RadioButton name="courier-vue2" value="sicepat" :checked="courier === 'sicepat'" @change="selectCourier">
        SiCepat Express
      </RadioButton>
      <RadioButton name="courier-vue2" value="jnt" :checked="courier === 'jnt'" @change="selectCourier">
        J&amp;T Express
      </RadioButton>
    </div>
    <span data-testid="radio-selected" class="kd:text-sm kd:text-foreground-muted">
      Terpilih: {{ courier }}
    </span>
  </div>
</template>

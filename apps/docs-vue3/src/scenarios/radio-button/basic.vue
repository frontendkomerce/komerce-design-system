<script setup>
import { ref } from 'vue';
import { RadioButton } from '@km-design-system/vue3';

const courier = ref('jne');
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <div class="kd:flex kd:flex-col kd:gap-2">
      <RadioButton name="courier-vue3" value="jne" :checked="courier === 'jne'" @change="(v) => (courier = v)">
        JNE Reguler
      </RadioButton>
      <RadioButton name="courier-vue3" value="sicepat" :checked="courier === 'sicepat'" @change="(v) => (courier = v)">
        SiCepat Express
      </RadioButton>
      <RadioButton name="courier-vue3" value="jnt" :checked="courier === 'jnt'" @change="(v) => (courier = v)">
        J&amp;T Express
      </RadioButton>
    </div>
    <span data-testid="radio-selected" class="kd:text-sm kd:text-foreground-muted">
      Terpilih: {{ courier }}
    </span>
  </div>
</template>

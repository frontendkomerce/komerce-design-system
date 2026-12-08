<script setup>
import { ref } from 'vue';
import { Checkbox } from '@km-design-system/vue3';

const checked = ref(false);
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-3">
    <Checkbox :checked="checked" @checked-change="(v) => (checked = v)">
      Setuju syarat &amp; ketentuan
    </Checkbox>
    <span data-testid="checkbox-status" class="kd:text-sm kd:text-foreground-muted">
      Status: {{ checked ? 'Tercentang' : 'Belum dicentang' }}
    </span>
  </div>
</template>

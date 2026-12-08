<script setup>
import { ref } from 'vue';
import { TimePicker } from '@km-design-system/vue3';

const time = ref('');
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <TimePicker
      label="Jam Penjemputan"
      placeholder="Pilih jam"
      :value="time"
      @value-change="(v) => (time = v)"
    />
    <span data-testid="timepicker-value" class="kd:text-sm kd:text-foreground-muted">
      Jam: {{ time || '(belum dipilih)' }}
    </span>
  </div>
</template>

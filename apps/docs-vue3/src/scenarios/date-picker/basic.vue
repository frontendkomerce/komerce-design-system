<script setup>
import { ref } from 'vue';
import { DatePicker } from '@km-design-system/vue3';

const date = ref('');
</script>

<template>
  <div class="kd:flex kd:max-w-sm kd:flex-col kd:gap-3">
    <DatePicker
      label="Tanggal Penjemputan"
      placeholder="Pilih tanggal"
      :value="date"
      @value-change="(v) => (date = v)"
    />
    <span data-testid="datepicker-value" class="kd:text-sm kd:text-foreground-muted">
      Tanggal: {{ date || '(belum dipilih)' }}
    </span>
  </div>
</template>

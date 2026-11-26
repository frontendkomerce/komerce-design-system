<script setup>
import { ref } from 'vue';
import { Button, DatePicker } from '@komerce-design/vue3';

const range = ref('2026-08-10 – 2026-08-17');
</script>

<template>
  <div class="kd:flex kd:max-w-md kd:flex-col kd:gap-3">
    <DatePicker
      mode="range"
      label="Periode Laporan Pengiriman"
      placeholder="Pilih rentang tanggal"
      :year="2026"
      :month="8"
      :value="range"
      :show-hint="true"
      @value-change="(v) => (range = v)"
    />
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-2">
      <Button size="small" variant="outline" @click="range = '2026-08-01 – 2026-08-07'">
        Minggu ke-1 Agu
      </Button>
      <Button size="small" variant="outline" @click="range = '2026-08-10 – 2026-08-20'">
        10–20 Agu 2026
      </Button>
    </div>
    <span data-testid="datepicker-range-value" class="kd:text-sm kd:text-foreground-muted">
      Rentang: {{ range || '(belum dipilih)' }}
    </span>
  </div>
</template>

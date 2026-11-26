<script setup>
import { ref } from 'vue';
import { DatePicker, SwitchButton, TimePicker } from '@komerce-design/vue3';

const date = ref('2026-08-17');
const time = ref('14:30');
const showTime = ref(true);

function formatDisplay(d) {
  return d.hasValue ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})` : '';
}

function formatHint(d) {
  return d.hasValue
    ? `Jadwal kurir: ${d.iso}${showTime.value ? ` pukul ${time.value} WIB` : ' (tanpa jam spesifik)'}`
    : 'Pilih tanggal dan waktu penjemputan.';
}
</script>

<template>
  <div class="kd:flex kd:max-w-xl kd:flex-col kd:gap-3">
    <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
      <DatePicker
        label="Tanggal Penjemputan Kustom"
        :value="date"
        :show-hint="true"
        :display-value="formatDisplay"
        :hint="formatHint"
        @value-change="(v) => (date = v)"
      />
      <TimePicker
        v-if="showTime"
        label="Jam Penjemputan"
        format="HH:mm"
        :editable="true"
        :value="time"
        @value-change="(v) => (time = v)"
      />
    </div>
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <SwitchButton size="small" :checked="showTime" @checked-change="(v) => (showTime = v)">
        Sertakan Jam Penjemputan (showTime)
      </SwitchButton>
      <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
        Jadwal: {{ date }}{{ showTime ? ` ${time} WIB` : '' }}
      </span>
    </div>
  </div>
</template>

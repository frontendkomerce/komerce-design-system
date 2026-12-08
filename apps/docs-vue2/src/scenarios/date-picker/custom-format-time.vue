<script>
import { DatePicker, SwitchButton } from '@km-design-system/vue2';

export default {
  name: 'Vue2DatePickerCustomFormatTimeScenario',
  components: { DatePicker, SwitchButton },
  data() {
    return {
      date: '2026-08-17',
      compactFormat: false,
    };
  },
  methods: {
    onDateChange(v) {
      this.date = v;
    },
    onCompactChange(v) {
      this.compactFormat = v;
    },
    formatDisplay(d) {
      return d.hasValue
        ? this.compactFormat
          ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year}`
          : `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})`
        : '';
    },
    formatHint(d) {
      return d.hasValue
        ? `Jadwal kurir: ${d.iso} (${this.compactFormat ? 'format ringkas DD/MM/YYYY' : 'format lengkap'})`
        : 'Pilih tanggal penjemputan.';
    },
  },
};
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
        @value-change="onDateChange"
      />
    </div>
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <SwitchButton size="small" :checked="compactFormat" @checked-change="onCompactChange">
        Format Ringkas (DD/MM/YYYY)
      </SwitchButton>
      <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
        Jadwal: {{ date }} ({{ compactFormat ? 'ringkas' : 'lengkap' }})
      </span>
    </div>
  </div>
</template>

<script>
import { DatePicker, SwitchButton, TimePicker } from '@komerce-design/vue2';

export default {
  name: 'Vue2DatePickerCustomFormatTimeScenario',
  components: { DatePicker, SwitchButton, TimePicker },
  data() {
    return {
      date: '2026-08-17',
      time: '14:30',
      showTime: true,
    };
  },
  methods: {
    onDateChange(v) {
      this.date = v;
    },
    onTimeChange(v) {
      this.time = v;
    },
    onShowTimeChange(v) {
      this.showTime = v;
    },
    formatDisplay(d) {
      return d.hasValue
        ? `${String(d.day).padStart(2, '0')}/${String(d.month).padStart(2, '0')}/${d.year} (${d.formatted})`
        : '';
    },
    formatHint(d) {
      return d.hasValue
        ? `Jadwal kurir: ${d.iso}${this.showTime ? ` pukul ${this.time} WIB` : ' (tanpa jam spesifik)'}`
        : 'Pilih tanggal dan waktu penjemputan.';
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
      <TimePicker
        v-if="showTime"
        label="Jam Penjemputan"
        format="HH:mm"
        :editable="true"
        :value="time"
        @value-change="onTimeChange"
      />
    </div>
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-4">
      <SwitchButton size="small" :checked="showTime" @checked-change="onShowTimeChange">
        Sertakan Jam Penjemputan (showTime)
      </SwitchButton>
      <span data-testid="datepicker-format-value" class="kd:text-sm kd:text-foreground-muted">
        Jadwal: {{ date }}{{ showTime ? ` ${time} WIB` : '' }}
      </span>
    </div>
  </div>
</template>

<script>
import { TimePicker } from '@km-design-system/vue2';

export default {
  name: 'Vue2TimePickerMinMaxDisabledScenario',
  components: { TimePicker },
  data() {
    return {
      singleTime: '10:00',
      rangeTime: '09:00 – 16:00',
    };
  },
  methods: {
    skipLunchHour(t) {
      return t.hour === 12;
    },
    onSingleChange(v) {
      this.singleTime = v;
    },
    onRangeChange(v) {
      this.rangeTime = v;
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:flex-col kd:gap-4">
    <div class="kd:flex kd:flex-wrap kd:items-start kd:gap-4">
      <TimePicker
        label="Jam Penjemputan (Single)"
        format="HH:mm"
        min-time="09:00"
        max-time="17:00"
        :disabled-time="skipLunchHour"
        :value="singleTime"
        :show-hint="true"
        hint="09:00–17:00 (istirahat 12:00 nonaktif)"
        @value-change="onSingleChange"
      />
      <TimePicker
        mode="range"
        label="Rentang Jam Operasional (Range)"
        format="HH:mm"
        min-time="08:00"
        max-time="18:00"
        :value="rangeTime"
        :show-hint="true"
        hint="mode='range' dibatasi 08:00 s/d 18:00"
        @value-change="onRangeChange"
      />
    </div>
    <div
      data-testid="timepicker-minmax-value"
      class="kd:flex kd:flex-wrap kd:gap-4 kd:text-sm kd:text-foreground-muted"
    >
      <span>Jam Kurir: {{ singleTime }}</span>
      <span>Rentang Shift: {{ rangeTime }}</span>
    </div>
  </div>
</template>

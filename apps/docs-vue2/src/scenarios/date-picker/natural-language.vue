<script>
import { Button, DatePicker, parseDateInput } from '@komerce-design/vue2';

export default {
  name: 'Vue2DatePickerNaturalLanguageScenario',
  components: { Button, DatePicker },
  data() {
    return {
      presets: ['hari ini', 'besok', '3 hari lagi', 'next friday', '17 Agustus 2026'],
      date: '2026-08-17',
      lastExpr: 'hari ini',
    };
  },
  methods: {
    onValueChange(v) {
      this.date = v;
    },
    onInputChange(t) {
      this.lastExpr = t;
    },
    applyExpression(expr) {
      this.lastExpr = expr;
      const parsed = parseDateInput(expr, 2026, 8, '2026-08-17');
      if (parsed) {
        const m = String(parsed.month).padStart(2, '0');
        const d = String(parsed.day).padStart(2, '0');
        this.date = `${parsed.year}-${m}-${d}`;
      }
    },
  },
};
</script>

<template>
  <div class="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
    <DatePicker
      :editable="true"
      today="2026-08-17"
      label="Jadwal Pickup (Natural Language ID / EN)"
      placeholder="Ketik 'besok', '3 hari lagi', 'next monday'..."
      :value="date"
      :show-hint="true"
      @value-change="onValueChange"
      @input-change="onInputChange"
    />
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
      <Button
        v-for="expr in presets"
        :key="expr"
        size="small"
        variant="outline"
        :on-click="() => applyExpression(expr)"
      >
        {{ expr }}
      </Button>
    </div>
    <span data-testid="datepicker-nl-value" class="kd:text-sm kd:text-foreground-muted">
      Ekspresi: "{{ lastExpr }}" → ISO: {{ date || '(belum valid)' }}
    </span>
  </div>
</template>

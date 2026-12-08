<script setup>
import { ref } from 'vue';
import { Button, DatePicker, parseDateInput } from '@km-design-system/vue3';

const PRESETS = ['hari ini', 'besok', '3 hari lagi', 'next friday', '17 Agustus 2026'];
const date = ref('2026-08-17');
const lastExpr = ref('hari ini');

function applyExpression(expr) {
  lastExpr.value = expr;
  const parsed = parseDateInput(expr, 2026, 8, '2026-08-17');
  if (parsed) {
    const m = String(parsed.month).padStart(2, '0');
    const d = String(parsed.day).padStart(2, '0');
    date.value = `${parsed.year}-${m}-${d}`;
  }
}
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
      @value-change="(v) => (date = v)"
      @input-change="(t) => (lastExpr = t)"
    />
    <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
      <Button
        v-for="expr in PRESETS"
        :key="expr"
        size="small"
        variant="outline"
        @click="applyExpression(expr)"
      >
        {{ expr }}
      </Button>
    </div>
    <span data-testid="datepicker-nl-value" class="kd:text-sm kd:text-foreground-muted">
      Ekspresi: "{{ lastExpr }}" → ISO: {{ date || '(belum valid)' }}
    </span>
  </div>
</template>

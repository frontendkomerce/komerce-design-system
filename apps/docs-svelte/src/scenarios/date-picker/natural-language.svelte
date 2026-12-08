<script lang="ts">
  import { Button, DatePicker, parseDateInput } from '@km-design-system/svelte';

  const PRESETS = ['hari ini', 'besok', '3 hari lagi', 'next friday', '17 Agustus 2026'] as const;
  let date = $state('2026-08-17');
  let lastExpr = $state('hari ini');

  function applyExpression(expr: string) {
    lastExpr = expr;
    const parsed = parseDateInput(expr, 2026, 8, '2026-08-17');
    if (parsed) {
      const m = String(parsed.month).padStart(2, '0');
      const d = String(parsed.day).padStart(2, '0');
      date = `${parsed.year}-${m}-${d}`;
    }
  }
</script>

<div class="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
  <DatePicker
    editable={true}
    today="2026-08-17"
    label="Jadwal Pickup (Natural Language ID / EN)"
    placeholder="Ketik 'besok', '3 hari lagi', 'next monday'..."
    value={date}
    showHint={true}
    onValueChange={(v) => (date = v)}
    onInputChange={(t) => (lastExpr = t)}
  />
  <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
    {#each PRESETS as expr (expr)}
      <Button size="small" variant="outline" onClick={() => applyExpression(expr)}>
        {expr}
      </Button>
    {/each}
  </div>
  <span data-testid="datepicker-nl-value" class="kd:text-sm kd:text-foreground-muted">
    Ekspresi: "{lastExpr}" → ISO: {date || '(belum valid)'}
  </span>
</div>

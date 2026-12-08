import React, { useState } from 'react';
import { Button, DatePicker, parseDateInput } from '@km-design-system/react';

const PRESETS = ['hari ini', 'besok', '3 hari lagi', 'next friday', '17 Agustus 2026'] as const;

export default function ReactDatePickerNaturalLanguageScenario() {
  const [date, setDate] = useState('2026-08-17');
  const [lastExpr, setLastExpr] = useState('hari ini');

  const applyExpression = (expr: string) => {
    setLastExpr(expr);
    const parsed = parseDateInput(expr, 2026, 8, '2026-08-17');
    if (parsed) {
      const m = String(parsed.month).padStart(2, '0');
      const d = String(parsed.day).padStart(2, '0');
      setDate(`${parsed.year}-${m}-${d}`);
    }
  };

  return (
    <div className="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
      <DatePicker
        editable
        today="2026-08-17"
        label="Jadwal Pickup (Natural Language ID / EN)"
        placeholder="Ketik 'besok', '3 hari lagi', 'next monday'..."
        value={date}
        showHint
        onValueChange={setDate}
        onInputChange={setLastExpr}
      />
      <div className="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
        {PRESETS.map((expr) => (
          <Button key={expr} size="small" variant="outline" onClick={() => applyExpression(expr)}>
            {expr}
          </Button>
        ))}
      </div>
      <span data-testid="datepicker-nl-value" className="kd:text-sm kd:text-foreground-muted">
        Ekspresi: &quot;{lastExpr}&quot; → ISO: {date || '(belum valid)'}
      </span>
    </div>
  );
}

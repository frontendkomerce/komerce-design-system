import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule, DatePickerModule, parseDateInput } from '@km-design-system/angular';

@Component({
  selector: 'scenario-date-picker-natural-language',
  standalone: true,
  imports: [CommonModule, ButtonModule, DatePickerModule],
  template: `
    <div class="kd:flex kd:max-w-lg kd:flex-col kd:gap-3">
      <kd-date-picker
        [editable]="true"
        today="2026-08-17"
        label="Jadwal Pickup (Natural Language ID / EN)"
        placeholder="Ketik 'besok', '3 hari lagi', 'next monday'..."
        [value]="date"
        [showHint]="true"
        (onValueChange)="date = $event"
        (onInputChange)="lastExpr = $event"
      ></kd-date-picker>
      <div class="kd:flex kd:flex-wrap kd:items-center kd:gap-1.5">
        <kd-button
          *ngFor="let expr of presets"
          size="small"
          variant="outline"
          (onClick)="applyExpression(expr)"
        >
          {{ expr }}
        </kd-button>
      </div>
      <span data-testid="datepicker-nl-value" class="kd:text-sm kd:text-foreground-muted">
        Ekspresi: "{{ lastExpr }}" → ISO: {{ date || '(belum valid)' }}
      </span>
    </div>
  `,
})
export class DatePickerNaturalLanguageScenarioComponent {
  presets = ['hari ini', 'besok', '3 hari lagi', 'next friday', '17 Agustus 2026'];
  date = '2026-08-17';
  lastExpr = 'hari ini';

  applyExpression(expr: string) {
    this.lastExpr = expr;
    const parsed = parseDateInput(expr, 2026, 8, '2026-08-17');
    if (parsed) {
      const m = String(parsed.month).padStart(2, '0');
      const d = String(parsed.day).padStart(2, '0');
      this.date = `${parsed.year}-${m}-${d}`;
    }
  }
}
export default DatePickerNaturalLanguageScenarioComponent;

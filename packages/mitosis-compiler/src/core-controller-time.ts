import { formatTimeDisplay, parseTimeInput } from './core-date.js';
import { getTimePickerState } from './core-views.js';
import { composeControllers, openField, type ControllerContext, type ControllerSpec } from './core-controller.js';

type TimeParts = { hour: number; minute: number; second: number };

const TIME_COMPANION_KEYS = ['inputText', 'selectedHour', 'selectedMinute', 'selectedSecond', 'selectedPeriod'] as const;

function currentParts({ resolved }: ControllerContext): TimeParts {
  const parsed = parseTimeInput(resolved.value);
  return {
    hour: resolved.selectedHour ?? (parsed?.hour ?? 0),
    minute: resolved.selectedMinute ?? (parsed?.minute ?? 0),
    second: resolved.selectedSecond ?? (parsed?.second ?? 0),
  };
}

function commitTime(ctx: ControllerContext, parts: TimeParts, patch: Record<string, any>, format = ctx.resolved.format || 'HH:mm', use12 = Boolean(ctx.resolved.use12Hours)): void {
  const timeStr = formatTimeDisplay(parts.hour, parts.minute, parts.second, format, use12);
  ctx.update({ ...patch, value: timeStr, inputText: timeStr });
  ctx.raw.onValueChange?.(timeStr);
}

function typeTime(ctx: ControllerContext, text: string): void {
  if (text === '') {
    ctx.update({ inputText: '', value: '', selectedHour: 0, selectedMinute: 0, selectedSecond: 0 });
    ctx.raw.onValueChange?.('');
    return;
  }
  const parsed = parseTimeInput(text);
  if (!parsed) { ctx.update({ inputText: text, value: ctx.resolved.value }); return; }
  const timeStr = formatTimeDisplay(parsed.hour, parsed.minute, parsed.second, ctx.resolved.format || 'HH:mm', Boolean(ctx.resolved.use12Hours));
  ctx.update({ inputText: text, value: timeStr, selectedHour: parsed.hour, selectedMinute: parsed.minute, selectedSecond: parsed.second, selectedPeriod: parsed.period || (parsed.hour >= 12 ? 'PM' : 'AM') });
  ctx.raw.onValueChange?.(timeStr);
}

export const timeField: ControllerSpec = {
  keys: ['value', 'inputText', 'selectedHour', 'selectedMinute', 'selectedSecond', 'selectedPeriod'],
  resolve: ({ raw, resolved, state }) => {
    if (raw.value === undefined) {
      delete state.__rawValue;
    } else {
      const prevRaw = state.__rawValue;
      state.__rawValue = raw.value;
      if ((prevRaw !== undefined && raw.value !== prevRaw) || (state.value !== undefined && raw.value !== state.value)) {
        delete state.value;
        for (const key of TIME_COMPANION_KEYS) {
          delete state[key];
          if (raw[key] === undefined) delete resolved[key];
        }
      }
    }
    resolved.snapshot = getTimePickerState(resolved);
  },
  handlers: (ctx) => ({
    onHourSelect: (hour: number) => {
      commitTime(ctx, { ...currentParts(ctx), hour }, { selectedHour: hour });
      ctx.raw.onHourSelect?.(hour);
    },
    onMinuteSelect: (minute: number) => {
      commitTime(ctx, { ...currentParts(ctx), minute }, { selectedMinute: minute, open: false });
      ctx.raw.onMinuteSelect?.(minute);
      ctx.raw.onOpenChange?.(false);
      ctx.raw.onBlur?.();
    },
    onSecondSelect: (second: number) => {
      commitTime(ctx, { ...currentParts(ctx), second }, { selectedSecond: second }, ctx.resolved.format || 'HH:mm:ss');
      ctx.raw.onSecondSelect?.(second);
    },
    onPeriodSelect: (period: 'AM' | 'PM') => {
      const parts = currentParts(ctx);
      if (period === 'PM' && parts.hour < 12) parts.hour += 12;
      if (period === 'AM' && parts.hour >= 12) parts.hour -= 12;
      commitTime(ctx, parts, { selectedPeriod: period, selectedHour: parts.hour }, ctx.resolved.format || 'HH:mm', true);
      ctx.raw.onPeriodSelect?.(period);
    },
    onInputChange: (text: string) => { typeTime(ctx, text); ctx.raw.onInputChange?.(text); },
    onValueChange: (val: any) => { ctx.update({ value: val }); ctx.raw.onValueChange?.(val); },
  }),
};

export const timePickerController = /* @__PURE__ */ composeControllers(openField, timeField);

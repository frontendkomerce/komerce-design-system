import { formatTimeDisplay, isTimeDisabled, parseTimeInput } from './core-date.js';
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

function clampTimeToBounds(parts: TimeParts, resolved: Record<string, any>): TimeParts {
  let { hour, minute, second } = parts;
  const minP = resolved.minTime ? parseTimeInput(resolved.minTime) : null;
  const maxP = resolved.maxTime ? parseTimeInput(resolved.maxTime) : null;
  if (minP && hour === minP.hour && (minute < minP.minute || (minute === minP.minute && second < minP.second))) {
    minute = minP.minute;
    second = Math.max(second, minP.second);
  }
  if (maxP && hour === maxP.hour && (minute > maxP.minute || (minute === maxP.minute && second > maxP.second))) {
    minute = maxP.minute;
    second = Math.min(second, maxP.second);
  }
  return { hour, minute, second };
}

function commitTime(ctx: ControllerContext, parts: TimeParts, patch: Record<string, any>, format = ctx.resolved.format || 'HH:mm', use12 = Boolean(ctx.resolved.use12Hours)): boolean {
  if (isTimeDisabled(parts, ctx.resolved)) return false;
  const timeStr = formatTimeDisplay(parts.hour, parts.minute, parts.second, format, use12);
  ctx.update({ ...patch, value: timeStr, inputText: timeStr });
  ctx.raw.onValueChange?.(timeStr);
  return true;
}

function typeTime(ctx: ControllerContext, text: string): void {
  if (text === '') {
    ctx.update({ inputText: '', value: '', selectedHour: 0, selectedMinute: 0, selectedSecond: 0 });
    ctx.raw.onValueChange?.('');
    return;
  }
  const parsed = parseTimeInput(text);
  if (!parsed || isTimeDisabled(parsed, ctx.resolved)) { ctx.update({ inputText: text, value: ctx.resolved.value }); return; }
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
      const next = clampTimeToBounds({ ...currentParts(ctx), hour }, ctx.resolved);
      if (!commitTime(ctx, next, { selectedHour: next.hour, selectedMinute: next.minute, selectedSecond: next.second })) return;
      ctx.raw.onHourSelect?.(hour);
    },
    onMinuteSelect: (minute: number) => {
      if (!commitTime(ctx, { ...currentParts(ctx), minute }, { selectedMinute: minute, open: false })) return;
      ctx.raw.onMinuteSelect?.(minute);
      ctx.raw.onOpenChange?.(false);
      ctx.raw.onBlur?.();
    },
    onSecondSelect: (second: number) => {
      if (!commitTime(ctx, { ...currentParts(ctx), second }, { selectedSecond: second }, ctx.resolved.format || 'HH:mm:ss')) return;
      ctx.raw.onSecondSelect?.(second);
    },
    onPeriodSelect: (period: 'AM' | 'PM') => {
      const parts = currentParts(ctx);
      if (period === 'PM' && parts.hour < 12) parts.hour += 12;
      if (period === 'AM' && parts.hour >= 12) parts.hour -= 12;
      const next = clampTimeToBounds(parts, ctx.resolved);
      if (!commitTime(ctx, next, { selectedPeriod: period, selectedHour: next.hour, selectedMinute: next.minute, selectedSecond: next.second }, ctx.resolved.format || 'HH:mm', true)) return;
      ctx.raw.onPeriodSelect?.(period);
    },
    onInputChange: (text: string) => { typeTime(ctx, text); ctx.raw.onInputChange?.(text); },
    onValueChange: (val: any) => { ctx.update({ value: val }); ctx.raw.onValueChange?.(val); },
  }),
};

export const timePickerController = /* @__PURE__ */ composeControllers(openField, timeField);

import { formatTimeDisplay, isTimeDisabled, parseTimeInput, toTimeSeconds } from './core-date.js';
import { getTimePickerState } from './core-views-time.js';
import { composeControllers, floatingOutsideEffect, openField, type ControllerContext, type ControllerSpec } from './core-controller.js';

type TimeParts = { hour: number; minute: number; second: number };

const TIME_COMPANION_KEYS = ['inputText', 'selectedHour', 'selectedMinute', 'selectedSecond', 'selectedPeriod', 'endHour', 'endMinute', 'endSecond', 'endPeriod'] as const;

const isRange = (ctx: ControllerContext): boolean => ctx.resolved.mode === 'range';

function unwrapSelect<T>(arg: T | { value: T; end?: boolean }): { value: T; isEnd: boolean } {
  if (arg && typeof arg === 'object' && 'value' in arg) {
    return { value: arg.value, isEnd: Boolean(arg.end) };
  }
  return { value: arg as T, isEnd: false };
}

function currentParts({ resolved }: ControllerContext): TimeParts {
  const parsed = parseTimeInput(resolved.value);
  return {
    hour: resolved.selectedHour ?? (parsed?.hour ?? 0),
    minute: resolved.selectedMinute ?? (parsed?.minute ?? 0),
    second: resolved.selectedSecond ?? (parsed?.second ?? 0),
  };
}

function currentRangeParts({ resolved }: ControllerContext): { start: TimeParts; end: TimeParts } {
  const raw = typeof resolved.value === 'string' ? resolved.value.trim() : '';
  const [sRaw, eRaw] = raw ? raw.split(/\s*(?:–|—|-)\s*|\s+(?:to|s\/d)\s+/i) : ['', ''];
  const pS = sRaw ? parseTimeInput(sRaw) : null;
  const pE = eRaw ? parseTimeInput(eRaw) : null;
  const sH = resolved.selectedHour ?? (pS?.hour ?? 9);
  const sM = resolved.selectedMinute ?? (pS?.minute ?? 0);
  const sS = resolved.selectedSecond ?? (pS?.second ?? 0);
  const eH = resolved.endHour ?? (pE?.hour ?? Math.min(23, sH + 1));
  const eM = resolved.endMinute ?? (pE?.minute ?? sM);
  const eS = resolved.endSecond ?? (pE?.second ?? sS);
  return {
    start: { hour: sH, minute: sM, second: sS },
    end: { hour: eH, minute: eM, second: eS },
  };
}

function clampTimeToBounds(parts: TimeParts, resolved: Record<string, any>, minOverride?: string): TimeParts {
  let { hour, minute, second } = parts;
  const minStr = minOverride || resolved.minTime;
  const minP = minStr ? parseTimeInput(minStr) : null;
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

function commitRangeTime(ctx: ControllerContext, start: TimeParts, end: TimeParts, isEnd: boolean, closeOnCommit: boolean): boolean {
  if (isTimeDisabled(start, ctx.resolved)) return false;
  const startIso = `${String(start.hour).padStart(2, '0')}:${String(start.minute).padStart(2, '0')}:${String(start.second).padStart(2, '0')}`;
  const minP = ctx.resolved.minTime ? parseTimeInput(ctx.resolved.minTime) : null;
  const startSec = toTimeSeconds(start.hour, start.minute, start.second);
  const minSec = minP ? toTimeSeconds(minP.hour, minP.minute, minP.second) : -1;
  const effEndMin = startSec > minSec ? startIso : ctx.resolved.minTime;
  let safeEnd = end;
  if (!isEnd && toTimeSeconds(end.hour, end.minute, end.second) < startSec) {
    safeEnd = clampTimeToBounds({ ...start }, ctx.resolved, effEndMin);
  }
  if (isTimeDisabled(safeEnd, { ...ctx.resolved, minTime: effEndMin })) return false;
  const fmt = ctx.resolved.format || 'HH:mm';
  const use12 = Boolean(ctx.resolved.use12Hours);
  const rangeStr = `${formatTimeDisplay(start.hour, start.minute, start.second, fmt, use12)} – ${formatTimeDisplay(safeEnd.hour, safeEnd.minute, safeEnd.second, fmt, use12)}`;
  const patch: Record<string, any> = {
    selectedHour: start.hour,
    selectedMinute: start.minute,
    selectedSecond: start.second,
    selectedPeriod: start.hour >= 12 ? 'PM' : 'AM',
    endHour: safeEnd.hour,
    endMinute: safeEnd.minute,
    endSecond: safeEnd.second,
    endPeriod: safeEnd.hour >= 12 ? 'PM' : 'AM',
    value: rangeStr,
    inputText: rangeStr,
  };
  if (closeOnCommit) patch.open = false;
  ctx.update(patch);
  ctx.raw.onValueChange?.(rangeStr);
  return true;
}

function typeTime(ctx: ControllerContext, text: string): void {
  if (text === '') {
    ctx.update({ inputText: '', value: '', selectedHour: 0, selectedMinute: 0, selectedSecond: 0, endHour: 0, endMinute: 0, endSecond: 0 });
    ctx.raw.onValueChange?.('');
    return;
  }
  const fmt = ctx.resolved.format || 'HH:mm';
  const use12 = Boolean(ctx.resolved.use12Hours);
  if (isRange(ctx)) {
    const parts = text.split(/\s*(?:–|—|-)\s*|\s+(?:to|s\/d)\s+/i);
    const s = parts[0] ? parseTimeInput(parts[0]) : null;
    const e = parts[1] ? parseTimeInput(parts[1]) : null;
    if (!s || !e || isTimeDisabled(s, ctx.resolved) || isTimeDisabled(e, ctx.resolved)) {
      ctx.update({ inputText: text, value: ctx.resolved.value });
      return;
    }
    const swap = toTimeSeconds(e.hour, e.minute, e.second) < toTimeSeconds(s.hour, s.minute, s.second);
    const [f, t] = swap ? [e, s] : [s, e];
    const rangeStr = `${formatTimeDisplay(f.hour, f.minute, f.second, fmt, use12)} – ${formatTimeDisplay(t.hour, t.minute, t.second, fmt, use12)}`;
    ctx.update({ inputText: text, value: rangeStr, selectedHour: f.hour, selectedMinute: f.minute, selectedSecond: f.second, selectedPeriod: f.hour >= 12 ? 'PM' : 'AM', endHour: t.hour, endMinute: t.minute, endSecond: t.second, endPeriod: t.hour >= 12 ? 'PM' : 'AM' });
    ctx.raw.onValueChange?.(rangeStr);
    return;
  }
  const parsed = parseTimeInput(text);
  if (!parsed || isTimeDisabled(parsed, ctx.resolved)) { ctx.update({ inputText: text, value: ctx.resolved.value }); return; }
  const timeStr = formatTimeDisplay(parsed.hour, parsed.minute, parsed.second, fmt, use12);
  ctx.update({ inputText: text, value: timeStr, selectedHour: parsed.hour, selectedMinute: parsed.minute, selectedSecond: parsed.second, selectedPeriod: parsed.period || (parsed.hour >= 12 ? 'PM' : 'AM') });
  ctx.raw.onValueChange?.(timeStr);
}

export const timeField: ControllerSpec = {
  keys: ['value', 'inputText', 'selectedHour', 'selectedMinute', 'selectedSecond', 'selectedPeriod', 'endHour', 'endMinute', 'endSecond', 'endPeriod'],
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
  effects: ({ resolved }) => [
    floatingOutsideEffect(resolved, [resolved.editable, resolved.mode, resolved.align]),
  ],
  handlers: (ctx) => ({
    onHourSelect: (arg: number | { value: number; end?: boolean }) => {
      const { value: hour, isEnd } = unwrapSelect(arg);
      if (isRange(ctx)) {
        const { start, end } = currentRangeParts(ctx);
        const startIso = `${String(start.hour).padStart(2, '0')}:${String(start.minute).padStart(2, '0')}:${String(start.second).padStart(2, '0')}`;
        const next = isEnd ? clampTimeToBounds({ ...end, hour }, ctx.resolved, startIso) : clampTimeToBounds({ ...start, hour }, ctx.resolved);
        if (!commitRangeTime(ctx, isEnd ? start : next, isEnd ? next : end, isEnd, false)) return;
        ctx.raw.onHourSelect?.(hour);
        return;
      }
      const next = clampTimeToBounds({ ...currentParts(ctx), hour }, ctx.resolved);
      if (!commitTime(ctx, next, { selectedHour: next.hour, selectedMinute: next.minute, selectedSecond: next.second })) return;
      ctx.raw.onHourSelect?.(hour);
    },
    onMinuteSelect: (arg: number | { value: number; end?: boolean }) => {
      const { value: minute, isEnd } = unwrapSelect(arg);
      if (isRange(ctx)) {
        const { start, end } = currentRangeParts(ctx);
        const close = isEnd && ctx.resolved.format !== 'HH:mm:ss';
        if (!commitRangeTime(ctx, isEnd ? start : { ...start, minute }, isEnd ? { ...end, minute } : end, isEnd, close)) return;
        ctx.raw.onMinuteSelect?.(minute);
        if (close) { ctx.raw.onOpenChange?.(false); ctx.raw.onBlur?.(); }
        return;
      }
      if (!commitTime(ctx, { ...currentParts(ctx), minute }, { selectedMinute: minute, open: false })) return;
      ctx.raw.onMinuteSelect?.(minute);
      ctx.raw.onOpenChange?.(false);
      ctx.raw.onBlur?.();
    },
    onSecondSelect: (arg: number | { value: number; end?: boolean }) => {
      const { value: second, isEnd } = unwrapSelect(arg);
      if (isRange(ctx)) {
        const { start, end } = currentRangeParts(ctx);
        if (!commitRangeTime(ctx, isEnd ? start : { ...start, second }, isEnd ? { ...end, second } : end, isEnd, isEnd)) return;
        ctx.raw.onSecondSelect?.(second);
        if (isEnd) { ctx.raw.onOpenChange?.(false); ctx.raw.onBlur?.(); }
        return;
      }
      if (!commitTime(ctx, { ...currentParts(ctx), second }, { selectedSecond: second }, ctx.resolved.format || 'HH:mm:ss')) return;
      ctx.raw.onSecondSelect?.(second);
    },
    onPeriodSelect: (arg: 'AM' | 'PM' | { value: 'AM' | 'PM'; end?: boolean }) => {
      const { value: period, isEnd } = unwrapSelect(arg);
      if (isRange(ctx)) {
        const { start, end } = currentRangeParts(ctx);
        const target = isEnd ? { ...end } : { ...start };
        if (period === 'PM' && target.hour < 12) target.hour += 12;
        if (period === 'AM' && target.hour >= 12) target.hour -= 12;
        const startIso = `${String(start.hour).padStart(2, '0')}:${String(start.minute).padStart(2, '0')}:${String(start.second).padStart(2, '0')}`;
        const next = isEnd ? clampTimeToBounds(target, ctx.resolved, startIso) : clampTimeToBounds(target, ctx.resolved);
        if (!commitRangeTime(ctx, isEnd ? start : next, isEnd ? next : end, isEnd, false)) return;
        ctx.raw.onPeriodSelect?.(period);
        return;
      }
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

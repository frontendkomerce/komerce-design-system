import { formatHumanDate, isDateDisabled, MONTH_ABBR, MONTH_NAMES, parseDateInput, resolveToday, shiftYearMonth, toDateKey, type DatePickerViewMode } from './core-date.js';
import { getDatePickerState } from './core-views-date.js';
import { composeControllers, floatingOutsideEffect, openField, type ControllerContext, type ControllerSpec } from './core-controller.js';

type DateSel = { year: number; month: number; day: number };

const DATE_VIEW_KEYS = ['viewMode', 'displayValue', 'inputText', 'selectedMonth', 'selectedYear', 'startMonth', 'startYear', 'hoverValue', 'hoverMonth', 'hoverYear', 'focusedDay'] as const;
const DATE_VALUE_COMPANION_KEYS = ['displayValue', 'inputText', 'selectedMonth', 'selectedYear', 'startMonth', 'startYear', 'endValue', 'endMonth', 'endYear', 'hoverValue', 'hoverMonth', 'hoverYear'] as const;
const pad2 = (n: number) => String(n).padStart(2, '0');
const shortDate = (y: number, m: number, d: number) => `${MONTH_ABBR[m - 1]} ${pad2(d)}, ${y}`;
const isoDate = (y: number, m: number, d: number) => `${y}-${pad2(m)}-${pad2(d)}`;
const pickerMode = (ctx: ControllerContext): string => ctx.resolved.mode || 'single';
const viewModeOf = (ctx: ControllerContext): string => {
  const mode = pickerMode(ctx);
  return ctx.resolved.viewMode || (mode === 'year' ? 'years' : mode === 'month' ? 'months' : 'days');
};

function resetOnModeChange({ raw, resolved, state }: ControllerContext): void {
  const mode = raw.mode || 'single';
  if (state.__mode !== undefined && state.__mode !== mode) {
    for (const key of DATE_VIEW_KEYS) {
      delete state[key];
      if (raw[key] === undefined) delete resolved[key];
    }
    delete state.__navYear;
    delete state.__navMonth;
    delete state.__navFocusedDay;
    delete state.__focusedPanel;
  }
  state.__mode = mode;
}

function syncControlledDateValue({ raw, resolved, state }: ControllerContext): void {
  if (raw.value === undefined) { delete state.__rawValue; return; }
  const prevRaw = state.__rawValue;
  state.__rawValue = raw.value;
  const committed = state.__committedValue;
  const matchesCommit = committed !== undefined && (raw.value === committed || raw.value === state.value);
  const externalChange = prevRaw !== undefined && raw.value !== prevRaw && !matchesCommit;
  if (!externalChange && state.__rangeSelectingEnd) {
    if (state.value !== undefined) resolved.value = state.value;
    return;
  }
  if (externalChange || (committed !== undefined && !matchesCommit)) {
    for (const key of DATE_VALUE_COMPANION_KEYS) {
      delete state[key];
      if (raw[key] === undefined) delete resolved[key];
    }
    delete state.value;
    delete state.__committedValue;
    delete state.__rangeSelectingEnd;
    delete state.__navYear;
    delete state.__navMonth;
    delete state.__navFocusedDay;
    if (raw.year === undefined) delete resolved.year;
    if (raw.month === undefined) delete resolved.month;
    if (raw.focusedDay === undefined) delete resolved.focusedDay;
    return;
  }
  if (state.value !== undefined) resolved.value = state.value;
}

function syncNavigatedState({ raw, resolved, state }: ControllerContext): void {
  if (raw.year !== state.__rawYear || raw.month !== state.__rawMonth) {
    state.__rawYear = raw.year;
    state.__rawMonth = raw.month;
    delete state.__navYear;
    delete state.__navMonth;
  }
  if (raw.focusedDay !== state.__rawFocusedDay) {
    state.__rawFocusedDay = raw.focusedDay;
    delete state.__navFocusedDay;
  }
  if (state.__navYear !== undefined) resolved.year = state.__navYear;
  if (state.__navMonth !== undefined) resolved.month = state.__navMonth;
  if (state.__navFocusedDay !== undefined) resolved.focusedDay = state.__navFocusedDay;
  resolved.focusedPanel = state.__focusedPanel || 0;
}

function moveVisibleMonth(ctx: ControllerContext, nextY: number, nextM: number, extra: Record<string, any> = {}): void {
  const { resolved, update } = ctx;
  const today = resolveToday(resolved.today);
  const panel = resolved.snapshot?.panels?.[0];
  const curY = resolved.year || panel?.year || today.year;
  const curM = resolved.month || panel?.month || today.month;
  const selY = resolved.selectedYear || curY;
  const selM = resolved.selectedMonth || curM;
  if (pickerMode(ctx) !== 'range') {
    update({ year: nextY, month: nextM, __navYear: nextY, __navMonth: nextM, selectedYear: selY, selectedMonth: selM, ...extra });
    return;
  }
  const nextPanel = shiftYearMonth(curY, curM, 1);
  update({
    year: nextY,
    month: nextM,
    __navYear: nextY,
    __navMonth: nextM,
    startYear: resolved.startYear || selY,
    startMonth: resolved.startMonth || selM,
    selectedYear: selY,
    selectedMonth: selM,
    endYear: resolved.endYear || nextPanel.year,
    endMonth: resolved.endMonth || nextPanel.month,
    ...extra,
  });
}

function selectRangeDay(ctx: ControllerContext, sel: DateSel): void {
  const { raw, resolved, state, update } = ctx;
  const today = resolveToday(resolved.today);
  const panel = resolved.snapshot?.panels?.[0];
  const curY = resolved.year || panel?.year || today.year;
  const curM = resolved.month || panel?.month || today.month;
  const second = shiftYearMonth(curY, curM, 1);
  if (!state.__rangeSelectingEnd) {
    const inSecond = sel.year === second.year && sel.month === second.month;
    const navY = inSecond ? curY : sel.year;
    const navM = inSecond ? curM : sel.month;
    update({ year: navY, month: navM, __navYear: navY, __navMonth: navM, startYear: sel.year, startMonth: sel.month, selectedYear: sel.year, selectedMonth: sel.month, value: sel.day, focusedDay: sel.day, __navFocusedDay: sel.day, __focusedPanel: inSecond ? 1 : 0, endValue: 0, hoverValue: 0, hoverMonth: 0, hoverYear: 0, displayValue: `${shortDate(sel.year, sel.month, sel.day)} – ...`, __rangeSelectingEnd: true });
    return;
  }
  const sY = state.startYear || resolved.startYear || resolved.selectedYear || resolved.year || sel.year;
  const sM = state.startMonth || resolved.startMonth || resolved.selectedMonth || resolved.month || sel.month;
  const sD = typeof state.value === 'number' && state.value > 0 ? state.value : typeof resolved.value === 'number' && resolved.value > 0 ? resolved.value : sel.day;
  const swap = toDateKey(sel.year, sel.month, sel.day) < toDateKey(sY, sM, sD);
  const [fY, fM, fD, tY, tM, tD] = swap ? [sel.year, sel.month, sel.day, sY, sM, sD] : [sY, sM, sD, sel.year, sel.month, sel.day];
  const fVisible = (fY === curY && fM === curM) || (fY === second.year && fM === second.month);
  const navY = fVisible ? curY : fY;
  const navM = fVisible ? curM : fM;
  const rangeIso = `${isoDate(fY, fM, fD)} – ${isoDate(tY, tM, tD)}`;
  update({ year: navY, month: navM, __navYear: navY, __navMonth: navM, startYear: fY, startMonth: fM, selectedYear: fY, selectedMonth: fM, value: fD, focusedDay: sel.day, __navFocusedDay: sel.day, endYear: tY, endMonth: tM, endValue: tD, hoverValue: 0, hoverMonth: 0, hoverYear: 0, displayValue: `${shortDate(fY, fM, fD)} – ${shortDate(tY, tM, tD)}`, __rangeSelectingEnd: false, __committedValue: rangeIso });
  raw.onValueChange?.(rangeIso);
  raw.onBlur?.();
}

function selectDay(ctx: ControllerContext, sel: DateSel): void {
  if (isDateDisabled(sel, ctx.resolved)) return;
  if (pickerMode(ctx) === 'range') { selectRangeDay(ctx, sel); return; }
  const human = formatHumanDate(sel.year, sel.month, sel.day);
  const committed = isoDate(sel.year, sel.month, sel.day);
  ctx.update({ year: sel.year, month: sel.month, __navYear: sel.year, __navMonth: sel.month, selectedYear: sel.year, selectedMonth: sel.month, value: sel.day, focusedDay: sel.day, __navFocusedDay: sel.day, displayValue: human, inputText: human, open: false, __committedValue: committed });
  ctx.raw.onValueChange?.(committed);
  ctx.raw.onOpenChange?.(false);
  ctx.raw.onBlur?.();
}

function commitMonth(ctx: ControllerContext, month: number): void {
  const safeM = Math.min(12, Math.max(1, month));
  const today = resolveToday(ctx.resolved.today);
  const y = ctx.resolved.year || today.year;
  if (pickerMode(ctx) === 'month') {
    const committed = `${y}-${pad2(safeM)}`;
    ctx.update({ month: safeM, __navMonth: safeM, selectedMonth: safeM, selectedYear: y, displayValue: `${MONTH_NAMES[safeM - 1]} ${y}`, open: false, __committedValue: committed });
    ctx.raw.onValueChange?.(committed);
    ctx.raw.onOpenChange?.(false);
    ctx.raw.onBlur?.();
  } else {
    ctx.update({ month: safeM, __navMonth: safeM, viewMode: 'days', selectedYear: ctx.resolved.selectedYear || y, selectedMonth: ctx.resolved.selectedMonth || (ctx.resolved.month || today.month) });
  }
  ctx.raw.onMonthChange?.(safeM);
}

function commitYear(ctx: ControllerContext, year: number): void {
  const today = resolveToday(ctx.resolved.today);
  if (pickerMode(ctx) === 'year') {
    const committed = String(year);
    ctx.update({ year, __navYear: year, selectedYear: year, displayValue: committed, open: false, __committedValue: committed });
    ctx.raw.onValueChange?.(committed);
    ctx.raw.onOpenChange?.(false);
    ctx.raw.onBlur?.();
  } else {
    ctx.update({ year, __navYear: year, viewMode: 'days', selectedYear: ctx.resolved.selectedYear || (ctx.resolved.year || today.year), selectedMonth: ctx.resolved.selectedMonth || (ctx.resolved.month || today.month) });
  }
  ctx.raw.onYearChange?.(year);
}

function stepMonth(ctx: ControllerContext, delta: number): void {
  const { resolved, update } = ctx;
  const today = resolveToday(resolved.today);
  const panel = resolved.snapshot?.panels?.[0];
  const curY = resolved.year || panel?.year || today.year;
  const curM = resolved.month || panel?.month || today.month;
  const selY = resolved.selectedYear || curY;
  const selM = resolved.selectedMonth || curM;
  const minY = resolved.minYear > 0 ? resolved.minYear : 1904;
  const maxY = resolved.maxYear > 0 ? resolved.maxYear : 0;
  const clampY = (y: number) => Math.max(minY, maxY > 0 ? Math.min(maxY, y) : y);
  const vMode = viewModeOf(ctx);
  if (vMode !== 'days') {
    const nextY = clampY(curY + (vMode === 'years' ? delta * 9 : delta));
    update({ year: nextY, __navYear: nextY, selectedYear: selY, selectedMonth: selM });
    return;
  }
  const next = shiftYearMonth(curY, curM, delta);
  moveVisibleMonth(ctx, next.year, next.month, { focusedDay: 0, __navFocusedDay: 0 });
}

function focusDay(ctx: ControllerContext, val: number | DateSel): void {
  const { resolved, update, raw, state } = ctx;
  const nextSeq = Number(state.__focusSeq || 0) + 1;
  if (typeof val === 'number') {
    update({ focusedDay: val, __navFocusedDay: val, __focusSeq: nextSeq });
    raw.onFocusedDayChange?.(val);
    return;
  }
  if (!val || typeof val !== 'object' || typeof val.day !== 'number') return;
  const today = resolveToday(resolved.today);
  const panel = resolved.snapshot?.panels?.[0];
  const curY = resolved.year || panel?.year || today.year;
  const curM = resolved.month || panel?.month || today.month;
  const focus = { focusedDay: val.day, __navFocusedDay: val.day, __focusSeq: nextSeq };
  const second = shiftYearMonth(curY, curM, 1);
  const inFirst = !val.year || !val.month || (val.year === curY && val.month === curM);
  const inSecond = pickerMode(ctx) === 'range' && val.year === second.year && val.month === second.month;
  if (inFirst || inSecond) {
    update({ ...focus, __focusedPanel: inSecond ? 1 : 0 });
  } else if (pickerMode(ctx) === 'range' && toDateKey(val.year, val.month, 1) > toDateKey(second.year, second.month, 1)) {
    const prev = shiftYearMonth(val.year, val.month, -1);
    moveVisibleMonth(ctx, prev.year, prev.month, { ...focus, __focusedPanel: 1 });
  } else {
    moveVisibleMonth(ctx, val.year, val.month, { ...focus, __focusedPanel: 0 });
  }
  raw.onFocusedDayChange?.(val.day);
}

function typeDate(ctx: ControllerContext, text: string): void {
  if (text === '') { ctx.update({ inputText: '', value: -1, focusedDay: 0, __navFocusedDay: 0, displayValue: '', __committedValue: '' }); ctx.raw.onValueChange?.(''); return; }
  const today = resolveToday(ctx.resolved.today);
  const baseY = ctx.resolved.year || today.year;
  const baseM = ctx.resolved.month || today.month;
  if (pickerMode(ctx) === 'range') {
    const parts = text.split(/\s*(?:–|—)\s*|\s+(?:to|s\/d)\s+/i);
    const s = parts[0] ? parseDateInput(parts[0], baseY, baseM, ctx.resolved.today) : null;
    const e = parts[1] ? parseDateInput(parts[1], baseY, baseM, ctx.resolved.today) : null;
    if (!s || !e || isDateDisabled(s, ctx.resolved) || isDateDisabled(e, ctx.resolved)) { ctx.update({ inputText: text }); return; }
    const swap = toDateKey(e.year, e.month, e.day) < toDateKey(s.year, s.month, s.day);
    const [f, t] = swap ? [e, s] : [s, e];
    const rangeIso = `${isoDate(f.year, f.month, f.day)} – ${isoDate(t.year, t.month, t.day)}`;
    ctx.update({ inputText: text, startYear: f.year, startMonth: f.month, selectedYear: f.year, selectedMonth: f.month, value: f.day, endYear: t.year, endMonth: t.month, endValue: t.day, focusedDay: t.day, __navFocusedDay: t.day, displayValue: `${shortDate(f.year, f.month, f.day)} – ${shortDate(t.year, t.month, t.day)}`, __rangeSelectingEnd: false, __committedValue: rangeIso });
    ctx.raw.onValueChange?.(rangeIso);
    return;
  }
  const parsed = parseDateInput(text, baseY, baseM, ctx.resolved.today);
  if (!parsed || isDateDisabled(parsed, ctx.resolved)) { ctx.update({ inputText: text }); return; }
  const committed = isoDate(parsed.year, parsed.month, parsed.day);
  ctx.update({ inputText: text, year: parsed.year, month: parsed.month, __navYear: parsed.year, __navMonth: parsed.month, selectedYear: parsed.year, selectedMonth: parsed.month, value: parsed.day, focusedDay: parsed.day, __navFocusedDay: parsed.day, displayValue: formatHumanDate(parsed.year, parsed.month, parsed.day), __committedValue: committed });
  ctx.raw.onValueChange?.(committed);
}

export const dateField: ControllerSpec = {
  keys: ['value', 'month', 'year', 'endValue', 'endMonth', 'endYear', 'viewMode', 'displayValue', 'inputText', 'selectedMonth', 'selectedYear', 'startMonth', 'startYear', 'hoverValue', 'hoverMonth', 'hoverYear', 'focusedDay'],
  resolve: (ctx) => {
    resetOnModeChange(ctx);
    syncControlledDateValue(ctx);
    syncNavigatedState(ctx);
    ctx.resolved.snapshot = getDatePickerState(ctx.resolved);
    ctx.resolved.focusedDay = ctx.resolved.snapshot.focusedDay;
  },
  effects: ({ resolved, state }) => [
    floatingOutsideEffect(resolved, [resolved.editable, resolved.mode, resolved.align]),
    {
      key: 'grid-focus',
      active: Boolean(resolved.open) && Number(state.__focusSeq || 0) > 0,
      deps: [Number(state.__focusSeq || 0)],
      run: (el) => {
        if (!el || !resolved.focusedDay) return;
        const grids = el.querySelectorAll?.('[role="grid"]');
        const panelIdx = Number(state.__focusedPanel || 0);
        const targetGrid = (grids && grids[panelIdx]) || grids?.[0] || el;
        const cell = targetGrid.querySelector?.(`[data-day="${resolved.focusedDay}"]`) as HTMLElement | null | undefined;
        if (cell && typeof cell.focus === 'function') cell.focus();
      },
    },
  ],
  handlers: (ctx) => ({
    onSelect: (val: number | DateSel) => {
      if (typeof val === 'number') {
        const today = resolveToday(ctx.resolved.today);
        const panel = ctx.resolved.snapshot?.panels?.[0];
        selectDay(ctx, { year: ctx.resolved.year || panel?.year || today.year, month: ctx.resolved.month || panel?.month || today.month, day: val });
      } else if (val && typeof val === 'object' && typeof val.day === 'number') selectDay(ctx, val);
      ctx.raw.onSelect?.(val);
    },
    onFocusedDayChange: (val: number | DateSel) => focusDay(ctx, val),
    onRangeSelect: (sel: DateSel) => { selectDay(ctx, sel); ctx.raw.onRangeSelect?.(sel); ctx.raw.onSelect?.(sel.day); },
    onHoverDate: (sel: DateSel) => {
      if (sel.day > 0 && isDateDisabled(sel, ctx.resolved)) return;
      const inRange = pickerMode(ctx) === 'range' && (ctx.state.__rangeSelectingEnd || ctx.resolved.endValue === 0);
      if (inRange || (sel.day === 0 && ctx.resolved.hoverValue)) ctx.update({ hoverYear: sel.year, hoverMonth: sel.month, hoverValue: sel.day });
      ctx.raw.onHoverDate?.(sel);
    },
    onMonthStep: (delta: number) => { stepMonth(ctx, delta); ctx.raw.onMonthStep?.(delta); },
    onMonthChange: (m: number) => commitMonth(ctx, m),
    onYearChange: (y: number) => commitYear(ctx, y),
    onGridSelect: (val: number) => (viewModeOf(ctx) === 'years' ? commitYear(ctx, val) : commitMonth(ctx, val)),
    onViewModeChange: (mode: DatePickerViewMode) => { ctx.update({ viewMode: mode }); ctx.raw.onViewModeChange?.(mode); },
    onInputChange: (text: string) => { typeDate(ctx, text); ctx.raw.onInputChange?.(text); },
    onValueChange: (val: any) => { ctx.update({ value: val, __committedValue: val }); ctx.raw.onValueChange?.(val); },
  }),
};

export const datePickerController = /* @__PURE__ */ composeControllers(openField, dateField);

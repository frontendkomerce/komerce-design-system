export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const MONTH_ABBR = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export type DatePickerMode = 'single' | 'range' | 'month' | 'year';

export type DatePickerViewMode = 'days' | 'months' | 'years';

export interface DatePickerValueContext {
  year: number;
  month: number;
  day: number;
  iso: string;
  formatted: string;
  time: string;
  startDate: Date | null;
  endDate: Date | null;
  range: string;
  mode: DatePickerMode;
  hasValue: boolean;
}

export type DatePickerFormatArg = Date & DatePickerValueContext;

export function getToday(now?: Date): { year: number; month: number; day: number } {
  const d = now ?? new Date();
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
}

export function resolveToday(today?: string, now?: Date): { year: number; month: number; day: number } {
  if (typeof today === 'string') {
    const m = today.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) {
      const year = parseInt(m[1]!, 10);
      const month = parseInt(m[2]!, 10);
      const day = parseInt(m[3]!, 10);
      const maxDay = month >= 1 && month <= 12 ? new Date(Date.UTC(year, month, 0)).getUTCDate() : 0;
      if (year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= maxDay) {
        return { year, month, day };
      }
    }
  }
  return getToday(now);
}

export function createDatePickerFormatArg(ctx: DatePickerValueContext): DatePickerFormatArg {
  const today = getToday();
  const d = new Date(ctx.year || today.year, Math.min(11, Math.max(0, (ctx.month || today.month) - 1)), Math.max(1, ctx.day || 1));
  return Object.assign(d, ctx, {
    toString() {
      return ctx.mode === 'range' ? ctx.range : ctx.formatted;
    },
  });
}

export type TimePickerMode = 'single' | 'range';

export interface TimePickerValueContext {
  hour: number;
  minute: number;
  second: number;
  hour12: number;
  period: 'AM' | 'PM';
  formatted: string;
  iso: string;
  startTime?: string;
  endTime?: string;
  range?: string;
  mode?: TimePickerMode;
  hasValue: boolean;
}

export type TimePickerFormatArg = TimePickerValueContext & {
  toString(): string;
};

export function createTimePickerFormatArg(ctx: TimePickerValueContext): TimePickerFormatArg {
  return Object.assign({}, ctx, {
    toString() {
      return ctx.formatted;
    },
  });
}

export function parseTimeInput(text?: string | null): { hour: number; minute: number; second: number; period?: 'AM' | 'PM' } | null {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{1,2})(?::(\d{2}))(?::(\d{2}))?(?:\s*(am|pm))?$/i);
  if (!match) return null;
  let hour = parseInt(match[1]!, 10);
  const minute = parseInt(match[2]!, 10);
  const second = match[3] ? parseInt(match[3]!, 10) : 0;
  const ampm = match[4] ? (match[4].toUpperCase() as 'AM' | 'PM') : undefined;

  if (minute < 0 || minute > 59 || second < 0 || second > 59) return null;

  if (ampm) {
    if (hour < 1 || hour > 12) return null;
    if (ampm === 'PM' && hour < 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
  } else {
    if (hour < 0 || hour > 23) return null;
  }

  return { hour, minute, second, period: ampm };
}

export function formatTimeDisplay(hour: number, minute: number, second = 0, format: 'HH:mm' | 'HH:mm:ss' = 'HH:mm', use12Hours = false): string {
  const safeH = Math.max(0, Math.min(23, hour));
  const safeM = Math.max(0, Math.min(59, minute));
  const safeS = Math.max(0, Math.min(59, second));
  const mStr = String(safeM).padStart(2, '0');
  const sStr = String(safeS).padStart(2, '0');

  if (use12Hours) {
    const h12 = safeH % 12 === 0 ? 12 : safeH % 12;
    const period = safeH >= 12 ? 'PM' : 'AM';
    const hStr = String(h12).padStart(2, '0');
    return format === 'HH:mm:ss' ? `${hStr}:${mStr}:${sStr} ${period}` : `${hStr}:${mStr} ${period}`;
  }

  const hStr = String(safeH).padStart(2, '0');
  return format === 'HH:mm:ss' ? `${hStr}:${mStr}:${sStr}` : `${hStr}:${mStr}`;
}

export interface CalendarCell {
  key: string;
  day: number;
  month: number;
  year: number;
  isBlank: boolean;
  isOutside: boolean;
  isToday: boolean;
  isSelected: boolean;
  isFocused: boolean;
  tabIndex: 0 | -1;
  isRangeStart: boolean;
  isRangeEnd: boolean;
  isInRange: boolean;
  disabled: boolean;
}

export interface DisabledDateContext {
  year: number;
  month: number;
  day: number;
  iso: string;
  weekday: number;
}

export interface DisabledTimeContext {
  hour: number;
  minute: number;
  second: number;
  iso: string;
}

export interface CalendarRow {
  key: string;
  cells: CalendarCell[];
}

export interface CalendarPanel {
  key: string;
  year: number;
  month: number;
  monthLabel: string;
  monthShortLabel: string;
  yearLabel: string;
  labelId: string;
  focusedDay: number;
  showPrev: boolean;
  showNext: boolean;
  cells: CalendarCell[];
  rows: CalendarRow[];
}

export interface MonthGridEntry {
  key: string;
  month: number;
  label: string;
  fullLabel: string;
  isSelected: boolean;
}

export interface YearGridEntry {
  key: string;
  year: number;
  label: string;
  isSelected: boolean;
}

export function toDateKey(year: number, month: number, day: number): number {
  if (!year || !month || !day || day <= 0) return 0;
  return year * 10000 + month * 100 + day;
}

export function shiftYearMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const d = new Date(Date.UTC(year || getToday().year, (month || 1) - 1 + delta, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

export function getCalendarDays(year = getToday().year, month = getToday().month) {
  const today = getToday();
  const safeYear = year && year > 0 ? Math.max(1904, year) : today.year;
  const safeMonth = Math.min(12, Math.max(1, month || today.month));
  const daysInMonth = new Date(Date.UTC(safeYear, safeMonth, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(safeYear, safeMonth - 1, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(safeYear, safeMonth - 1, 1)).getUTCDay();
  const leadingBlanks = Array.from({ length: firstWeekday }, (_, i) => i);
  const leadingDays = Array.from({ length: firstWeekday }, (_, i) => prevMonthDays - firstWeekday + 1 + i);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalOccupied = firstWeekday + daysInMonth;
  const totalCells = totalOccupied > 35 ? 42 : 35;
  const trailingDays = Array.from({ length: Math.max(0, totalCells - totalOccupied) }, (_, i) => i + 1);
  const monthLabel = `${MONTH_NAMES[safeMonth - 1]} ${safeYear}`;
  const monthShortLabel = MONTH_ABBR[safeMonth - 1] || 'Jan';
  return {
    year: safeYear,
    month: safeMonth,
    daysInMonth,
    leadingBlanks,
    leadingDays,
    days,
    trailingDays,
    monthLabel,
    monthShortLabel,
  };
}

export function buildCalendarPanel(
  year: number,
  month: number,
  opts: {
    selectedKey?: number;
    rangeStartKey?: number;
    rangeEndKey?: number;
    todayKey?: number;
    focusedDay?: number;
    /** False for the range panel that does not hold the roving tab stop. */
    tabbable?: boolean;
    idPrefix?: string;
    showPrev?: boolean;
    showNext?: boolean;
    minDate?: string;
    maxDate?: string;
    today?: string;
    minDateKey?: number;
    maxDateKey?: number;
    disabledDate?: (ctx: DisabledDateContext) => boolean;
  } = {}
): CalendarPanel {
  const cal = getCalendarDays(year, month);
  const prevYM = shiftYearMonth(cal.year, cal.month, -1);
  const nextYM = shiftYearMonth(cal.year, cal.month, 1);
  const rStart = opts.rangeStartKey && opts.rangeEndKey ? Math.min(opts.rangeStartKey, opts.rangeEndKey) : (opts.rangeStartKey || 0);
  const rEnd = opts.rangeStartKey && opts.rangeEndKey ? Math.max(opts.rangeStartKey, opts.rangeEndKey) : 0;
  const today = resolveToday(opts.today);
  const effTodayKey = opts.todayKey !== undefined ? opts.todayKey : toDateKey(today.year, today.month, today.day);
  const minParsed = opts.minDateKey === undefined && opts.minDate ? parseDateInput(opts.minDate, today.year, today.month, opts.today) : null;
  const maxParsed = opts.maxDateKey === undefined && opts.maxDate ? parseDateInput(opts.maxDate, today.year, today.month, opts.today) : null;
  const effMinKey = opts.minDateKey !== undefined ? opts.minDateKey : (minParsed ? toDateKey(minParsed.year, minParsed.month, minParsed.day) : 0);
  const effMaxKey = opts.maxDateKey !== undefined ? opts.maxDateKey : (maxParsed ? toDateKey(maxParsed.year, maxParsed.month, maxParsed.day) : 0);
  const checkCellDisabled = (y: number, m: number, d: number): boolean =>
    isDateDisabled({ year: y, month: m, day: d }, { minDateKey: effMinKey, maxDateKey: effMaxKey, disabledDate: opts.disabledDate });
  const currentDisabled: (boolean | undefined)[] = [];
  const checkCurrentDayDisabled = (d: number): boolean => {
    const cached = currentDisabled[d];
    if (cached !== undefined) return cached;
    const res = checkCellDisabled(cal.year, cal.month, d);
    currentDisabled[d] = res;
    return res;
  };

  let selectedInMonthDay = 0;
  let todayInMonthDay = 0;
  let firstEnabledDay = 0;
  for (const d of cal.days) {
    const k = toDateKey(cal.year, cal.month, d);
    const isSel = opts.selectedKey === k || (rStart > 0 && k === rStart) || (rEnd > 0 && k === rEnd);
    if (isSel && !selectedInMonthDay) selectedInMonthDay = d;
    if (effTodayKey > 0 && k === effTodayKey && !todayInMonthDay) todayInMonthDay = d;
    if (!firstEnabledDay && !checkCurrentDayDisabled(d)) firstEnabledDay = d;
  }
  const candidateFocus =
    opts.focusedDay && opts.focusedDay > 0
      ? Math.min(cal.daysInMonth, Math.max(1, opts.focusedDay))
      : selectedInMonthDay || todayInMonthDay || firstEnabledDay || 1;
  const focusedDay =
    !opts.focusedDay && checkCurrentDayDisabled(candidateFocus) && firstEnabledDay > 0
      ? firstEnabledDay
      : candidateFocus;

  const makeCell = (prefix: string, y: number, m: number, d: number, isOutside: boolean): CalendarCell => {
    const k = toDateKey(y, m, d);
    const disabled = isOutside ? checkCellDisabled(y, m, d) : checkCurrentDayDisabled(d);
    const isRangeStart = rStart > 0 && k === rStart;
    const isRangeEnd = rEnd > 0 && k === rEnd;
    const isInRange = rStart > 0 && rEnd > 0 && k >= rStart && k <= rEnd;
    const isSelected = (!isOutside && opts.selectedKey === k) || isRangeStart || isRangeEnd;
    const isToday = !isOutside && !isSelected && effTodayKey > 0 && k === effTodayKey;
    const isFocused = opts.tabbable !== false && !isOutside && d === focusedDay;
    return {
      key: `${prefix}-${y}-${m}-${d}`,
      day: d,
      month: m,
      year: y,
      isBlank: false,
      isOutside,
      isToday,
      isSelected,
      isFocused,
      tabIndex: isFocused ? 0 : -1,
      isRangeStart,
      isRangeEnd,
      isInRange,
      disabled,
    };
  };

  const cells: CalendarCell[] = [
    ...cal.leadingDays.map((d) => makeCell('p', prevYM.year, prevYM.month, d, true)),
    ...cal.days.map((d) => makeCell('c', cal.year, cal.month, d, false)),
    ...cal.trailingDays.map((d) => makeCell('n', nextYM.year, nextYM.month, d, true)),
  ];

  const rows: CalendarRow[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push({
      key: `row-${cal.year}-${cal.month}-${i / 7}`,
      cells: cells.slice(i, i + 7),
    });
  }

  return {
    key: `panel-${cal.year}-${cal.month}`,
    year: cal.year,
    month: cal.month,
    monthLabel: cal.monthLabel,
    monthShortLabel: cal.monthShortLabel,
    yearLabel: String(cal.year),
    labelId: `${opts.idPrefix ? `${opts.idPrefix}-` : ''}panel-${cal.year}-${cal.month}-label`,
    focusedDay,
    showPrev: opts.showPrev ?? true,
    showNext: opts.showNext ?? true,
    cells,
    rows,
  };
}

export function getMonthGridEntries(selectedMonth = 1): MonthGridEntry[] {
  const safe = Math.min(12, Math.max(1, selectedMonth || 1));
  return MONTH_ABBR.map((label, idx) => {
    const month = idx + 1;
    return {
      key: `m-${month}`,
      month,
      label,
      fullLabel: MONTH_NAMES[idx] || label,
      isSelected: month === safe,
    };
  });
}

export function getYearGridEntries(selectedYear = getToday().year, baseYear?: number): YearGridEntry[] {
  const todayYear = getToday().year;
  const target = baseYear && baseYear > 0 ? Math.max(1904, baseYear) : (selectedYear > 0 ? Math.max(1904, selectedYear) : todayYear);
  const startYear = Math.max(1904, Math.floor((target - 2021) / 9) * 9 + 2021);
  return Array.from({ length: 9 }, (_, i) => {
    const year = startYear + i;
    return {
      key: `y-${year}`,
      year,
      label: String(year),
      isSelected: year === selectedYear,
    };
  });
}

export function formatDateDisplay(
  year = getToday().year,
  month = 1,
  day = 0,
  displayValue = ''
): string {
  if (displayValue && displayValue.trim() !== '') return displayValue;
  if (!day || day <= 0) return '';
  const m = String(Math.min(12, Math.max(1, month || 1))).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year || getToday().year}-${m}-${d}`;
}

export function formatHumanDate(year = getToday().year, month = getToday().month, day = 1): string {
  if (!day || day <= 0) return '';
  const today = getToday();
  const mName = MONTH_NAMES[Math.min(12, Math.max(1, month || today.month)) - 1] || MONTH_NAMES[today.month - 1] || 'January';
  const dStr = String(day).padStart(2, '0');
  return `${mName} ${dStr}, ${year || today.year}`;
}

const ID_MONTH_MAP: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, mei: 5, jun: 6,
  jul: 7, aug: 8, agu: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, des: 12,
};

const WEEKDAY_NAME_MAP: Record<string, number> = {
  sunday: 0, sun: 0, minggu: 0,
  monday: 1, mon: 1, senin: 1,
  tuesday: 2, tue: 2, selasa: 2,
  wednesday: 3, wed: 3, rabu: 3,
  thursday: 4, thu: 4, kamis: 4,
  friday: 5, fri: 5, jumat: 5,
  saturday: 6, sat: 6, sabtu: 6,
};

export function parseDateInput(
  raw: string,
  fallbackYear: number | string = getToday().year,
  _fallbackMonth = getToday().month,
  todayProp?: string
): { year: number; month: number; day: number } | null {
  const text = (raw || '').trim();
  if (!text) return null;
  const lower = text.toLowerCase();
  const today = resolveToday(
    typeof todayProp === 'string' && todayProp.trim() !== ''
      ? todayProp
      : typeof fallbackYear === 'string' && fallbackYear.trim() !== ''
        ? fallbackYear
        : undefined
  );
  const baseDate = new Date(Date.UTC(today.year, today.month - 1, today.day));
  const addDays = (days: number) => {
    const d = new Date(baseDate.getTime() + days * 86400000);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  };
  if (lower === 'today' || lower === 'hari ini' || lower === 'now') return addDays(0);
  if (lower === 'tomorrow' || lower === 'besok') return addDays(1);
  if (lower === 'yesterday' || lower === 'kemarin') return addDays(-1);
  if (lower === 'next week' || lower === 'minggu depan') return addDays(7);
  if (lower === 'next month' || lower === 'bulan depan') {
    const next = shiftYearMonth(baseDate.getUTCFullYear(), baseDate.getUTCMonth() + 1, 1);
    return { year: next.year, month: next.month, day: 1 };
  }
  const inDaysMatch = lower.match(/^(?:in\s+(\d+)\s+days?|(\d+)\s+days?\s+from\s+now|(\d+)\s+hari\s+lagi)$/);
  if (inDaysMatch) return addDays(parseInt((inDaysMatch[1] || inDaysMatch[2] || inDaysMatch[3])!, 10));
  const agoDaysMatch = lower.match(/^(?:(\d+)\s+days?\s+ago|(\d+)\s+hari\s+(?:yang\s+)?lalu)$/);
  if (agoDaysMatch) return addDays(-parseInt((agoDaysMatch[1] || agoDaysMatch[2])!, 10));
  const inWeeksMatch = lower.match(/^(?:in\s+(\d+)\s+weeks?|(\d+)\s+minggu\s+lagi)$/);
  if (inWeeksMatch) return addDays(parseInt((inWeeksMatch[1] || inWeeksMatch[2])!, 10) * 7);
  const inMonthsMatch = lower.match(/^(?:in\s+(\d+)\s+months?|(\d+)\s+bulan\s+lagi)$/);
  if (inMonthsMatch) {
    const next = shiftYearMonth(baseDate.getUTCFullYear(), baseDate.getUTCMonth() + 1, parseInt((inMonthsMatch[1] || inMonthsMatch[2])!, 10));
    return { year: next.year, month: next.month, day: 1 };
  }
  const nextWeekdayMatch = lower.match(/^(?:next|hari)\s+([a-z]+)$/);
  if (nextWeekdayMatch && WEEKDAY_NAME_MAP[nextWeekdayMatch[1]!] !== undefined) {
    const targetDow = WEEKDAY_NAME_MAP[nextWeekdayMatch[1]!]!;
    const currentDow = baseDate.getUTCDay();
    const diff = ((targetDow - currentDow + 7) % 7) || 7;
    return addDays(diff);
  }
  const isoMatch = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1]!, 10);
    const m = Math.min(12, Math.max(1, parseInt(isoMatch[2]!, 10)));
    const maxD = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const d = Math.min(maxD, Math.max(1, parseInt(isoMatch[3]!, 10)));
    return { year: y, month: m, day: d };
  }
  const dmySlashMatch = text.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmySlashMatch) {
    const y = parseInt(dmySlashMatch[3]!, 10);
    const p1 = parseInt(dmySlashMatch[1]!, 10);
    const p2 = parseInt(dmySlashMatch[2]!, 10);
    const m = p2 <= 12 ? Math.max(1, p2) : Math.min(12, Math.max(1, p1));
    const rawD = p2 <= 12 ? p1 : p2;
    const maxD = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { year: y, month: m, day: Math.min(maxD, Math.max(1, rawD)) };
  }
  const namedMatch = text.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (namedMatch) {
    const mNum = ID_MONTH_MAP[namedMatch[1]!.slice(0, 3).toLowerCase()];
    if (mNum) {
      const y = parseInt(namedMatch[3]!, 10);
      const maxD = new Date(Date.UTC(y, mNum, 0)).getUTCDate();
      const d = Math.min(maxD, Math.max(1, parseInt(namedMatch[2]!, 10)));
      return { year: y, month: mNum, day: d };
    }
  }
  const dmyNamedMatch = text.match(/^(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})$/);
  if (dmyNamedMatch) {
    const mNum = ID_MONTH_MAP[dmyNamedMatch[2]!.slice(0, 3).toLowerCase()];
    if (mNum) {
      const y = parseInt(dmyNamedMatch[3]!, 10);
      const maxD = new Date(Date.UTC(y, mNum, 0)).getUTCDate();
      const d = Math.min(maxD, Math.max(1, parseInt(dmyNamedMatch[1]!, 10)));
      return { year: y, month: mNum, day: d };
    }
  }
  return null;
}

export function isDateDisabled(
  date: { year: number; month: number; day: number },
  opts: {
    minDate?: string;
    maxDate?: string;
    today?: string;
    minDateKey?: number;
    maxDateKey?: number;
    disabledDate?: (ctx: DisabledDateContext) => boolean;
  } = {}
): boolean {
  if (!date || !date.year || !date.month || !date.day || date.day <= 0) return false;
  const k = toDateKey(date.year, date.month, date.day);
  if (k <= 0) return false;
  const needsToday = (opts.minDateKey === undefined && Boolean(opts.minDate)) || (opts.maxDateKey === undefined && Boolean(opts.maxDate));
  const today = needsToday ? resolveToday(opts.today) : null;
  const minParsed =
    opts.minDateKey === undefined && opts.minDate && today
      ? parseDateInput(opts.minDate, today.year, today.month, opts.today)
      : null;
  const maxParsed =
    opts.maxDateKey === undefined && opts.maxDate && today
      ? parseDateInput(opts.maxDate, today.year, today.month, opts.today)
      : null;
  const minK =
    opts.minDateKey !== undefined
      ? opts.minDateKey
      : minParsed
        ? toDateKey(minParsed.year, minParsed.month, minParsed.day)
        : 0;
  const maxK =
    opts.maxDateKey !== undefined
      ? opts.maxDateKey
      : maxParsed
        ? toDateKey(maxParsed.year, maxParsed.month, maxParsed.day)
        : 0;
  if (minK > 0 && k < minK) return true;
  if (maxK > 0 && k > maxK) return true;
  if (typeof opts.disabledDate === 'function') {
    const iso = formatDateDisplay(date.year, date.month, date.day);
    const weekday = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay();
    return Boolean(opts.disabledDate({ year: date.year, month: date.month, day: date.day, iso, weekday }));
  }
  return false;
}

export function toTimeSeconds(hour: number, minute: number, second = 0): number {
  return (
    Math.max(0, Math.min(23, hour || 0)) * 3600 +
    Math.max(0, Math.min(59, minute || 0)) * 60 +
    Math.max(0, Math.min(59, second || 0))
  );
}

export function isTimeDisabled(
  time: { hour: number; minute: number; second?: number },
  opts: {
    minTime?: string;
    maxTime?: string;
    disabledTime?: (ctx: DisabledTimeContext) => boolean;
  } = {}
): boolean {
  if (!time) return false;
  const h = Math.max(0, Math.min(23, time.hour ?? 0));
  const m = Math.max(0, Math.min(59, time.minute ?? 0));
  const s = Math.max(0, Math.min(59, time.second ?? 0));
  const curSec = toTimeSeconds(h, m, s);
  const minP = opts.minTime ? parseTimeInput(opts.minTime) : null;
  const maxP = opts.maxTime ? parseTimeInput(opts.maxTime) : null;
  if (minP && curSec < toTimeSeconds(minP.hour, minP.minute, minP.second)) return true;
  if (maxP && curSec > toTimeSeconds(maxP.hour, maxP.minute, maxP.second)) return true;
  if (typeof opts.disabledTime === 'function') {
    const iso = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return Boolean(opts.disabledTime({ hour: h, minute: m, second: s, iso }));
  }
  return false;
}

export interface PaginationEntry {
  key: string;
  label: string;
  page: number;
  isEllipsis: boolean;
  isCurrent: boolean;
}

export function getPaginationEntries(current = 1, total = 1): PaginationEntry[] {
  const safeTotal = Math.max(1, total || 1);
  const safeCurrent = Math.min(Math.max(1, current || 1), safeTotal);
  const raw: number[] = [];
  for (let p = 1; p <= safeTotal; p++) {
    if (p === 1 || p === safeTotal || Math.abs(p - safeCurrent) <= 1) raw.push(p);
  }
  const entries: PaginationEntry[] = [];
  let prev = 0;
  for (const page of raw) {
    if (prev > 0 && page - prev > 1) {
      entries.push({ key: `e-${prev}`, label: '...', page: -1, isEllipsis: true, isCurrent: false });
    }
    entries.push({ key: `p-${page}`, label: String(page), page, isEllipsis: false, isCurrent: page === safeCurrent });
    prev = page;
  }
  return entries;
}

export function parseDateRange(value?: string | null): { start: string; end: string } | null {
  if (!value || typeof value !== 'string') return null;
  const parts = value
    .trim()
    .split(/\s*(?:–|—|\.\.)\s*|\s+(?:to|s\/d)\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { start: parts[0], end: parts[1] };
}

export function getBreadcrumbItems<T extends { label: string; href?: string; current?: boolean }>(
  items: T[] = [],
  collapsed = false
): Array<T & { originalIndex: number; isEllipsis?: boolean }> {
  const indexed = (items || []).map((item, idx) => Object.assign({}, item, { originalIndex: idx }));
  if (!collapsed || indexed.length <= 4) return indexed;
  return [
    indexed[0]!,
    { label: '...', href: '#', current: false, originalIndex: -1, isEllipsis: true } as unknown as T & { originalIndex: number; isEllipsis?: boolean },
    indexed[indexed.length - 2]!,
    indexed[indexed.length - 1]!,
  ];
}

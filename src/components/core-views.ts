import { clampPercent } from './core-a11y.js';
import {
  buildCalendarPanel,
  createDatePickerFormatArg,
  createTimePickerFormatArg,
  formatDateDisplay,
  formatHumanDate,
  formatTimeDisplay,
  getCalendarDays,
  getMonthGridEntries,
  getPaginationEntries,
  getYearGridEntries,
  MONTH_ABBR,
  MONTH_NAMES,
  parseDateInput,
  parseTimeInput,
  resolveToday,
  shiftYearMonth,
  toDateKey,
  toTimeSeconds,
  WEEKDAY_LABELS,
  type DatePickerFormatArg,
  type DatePickerMode,
  type DatePickerViewMode,
  type DisabledDateContext,
  type DisabledTimeContext,
  type TimePickerFormatArg,
  type TimePickerMode,
} from './core-date.js';
import { computeOtpDigits, filterDropdownOptions } from './core-form.js';

export function getChoiceState(props: { label?: string; leftLabel?: boolean; rightLabel?: boolean; error?: boolean; errorMessage?: string }) {
  const hasLabel = Boolean(props.label && props.label !== '');
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage !== '');
  const hasError = Boolean(props.error || hasErrorText);
  return {
    hasLabel,
    hasError,
    helpText: hasErrorText ? props.errorMessage! : '',
    showLeft: Boolean(props.leftLabel && hasLabel),
    showRight: Boolean(!props.leftLabel && props.rightLabel !== false && hasLabel),
  };
}

export function getSliderState(props: {
  value?: number;
  min?: number;
  max?: number;
  label?: string | ((value: number) => string);
  hint?: string | ((value: number) => string);
  formatValue?: (value: number) => string;
  error?: boolean;
  errorMessage?: string;
}) {
  const val = Number.isFinite(Number(props.value)) ? Number(props.value) : 0;
  const pct = clampPercent(val, props.min ?? 0, props.max ?? 100);
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage !== '');
  const hasError = Boolean(props.error || hasErrorText);
  const resolvedLabel = typeof props.label === 'function' ? props.label(val) : (props.label ?? '');
  const resolvedHint = typeof props.hint === 'function' ? props.hint(val) : (props.hint ?? '');
  const displayValue = typeof props.formatValue === 'function' ? props.formatValue(val) : `${val}`;
  return {
    pct,
    barStyle: { width: `${pct}%` },
    thumbStyle: { left: `${pct}%` },
    resolvedLabel,
    displayValue,
    hasError,
    helpText: hasErrorText ? props.errorMessage! : resolvedHint,
  };
}

export type SliderSnapshot = ReturnType<typeof getSliderState>;

export function getInputState(props: { value?: string; defaultValue?: string; error?: boolean; errorMessage?: string; hint?: string | ((value: string) => string); maxLength?: number; validating?: boolean; state?: string }) {
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage !== '');
  const hasError = Boolean(props.error || props.state === 'error' || hasErrorText);
  const valStr = String((props.value !== undefined && props.value !== '' ? props.value : props.defaultValue) ?? '');
  const resolvedHint = typeof props.hint === 'function' ? props.hint(valStr) : (props.hint ?? '');
  return {
    hasError,
    isValidating: Boolean(props.validating),
    helpText: hasErrorText ? props.errorMessage! : resolvedHint,
    countText: `${valStr.length} / ${props.maxLength ?? 200}`,
  };
}

export type InputSnapshot = ReturnType<typeof getInputState>;

export function getOtpState(props: { value?: string; length?: number; error?: boolean; errorMessage?: string; hint?: string | ((value: string) => string); validating?: boolean; state?: string }) {
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage !== '');
  const hasError = Boolean(props.error || props.state === 'error' || hasErrorText);
  const valStr = String(props.value ?? '');
  const resolvedHint = typeof props.hint === 'function' ? props.hint(valStr) : (props.hint ?? '');
  const digits = computeOtpDigits(props.value, props.length ?? 6).map((char, index) => ({ index, char }));
  return { hasError, isValidating: Boolean(props.validating), digits, helpText: hasErrorText ? props.errorMessage! : resolvedHint };
}

export type OtpSnapshot = ReturnType<typeof getOtpState>;

export function getDropdownState<T extends { label: string; value: string; disabled?: boolean }>(props: {
  options?: T[];
  value?: string | unknown[];
  values?: string[];
  multiple?: boolean;
  maxSelected?: number;
  maxSelectedHint?: string;
  maxVisibleChips?: number;
  displayValue?: string | ((value: string) => string);
  displayValues?: Array<{ value: string; label: string }> | ((values: string[]) => Array<{ value: string; label: string }>);
  placeholder?: string;
  searchQuery?: string;
  open?: boolean;
  error?: boolean;
  errorMessage?: string;
  hint?: string | ((value: string) => string);
  validating?: boolean;
  state?: string;
}) {
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage !== '');
  const hasError = Boolean(props.error || props.state === 'error' || hasErrorText);
  const options = Array.isArray(props.options) ? props.options : [];
  const filtered = filterDropdownOptions(options, props.searchQuery);
  const isMultiple = Boolean(props.multiple);
  const selectedValues: string[] = [];
  if (isMultiple && Array.isArray(props.values)) {
    for (const v of props.values) {
      const s = String(v ?? '');
      if (s !== '' && !selectedValues.includes(s)) selectedValues.push(s);
    }
  }
  const optLabelMap = new Map<string, string>(options.map((o) => [o.value, o.label]));
  const dvLabelMap = new Map<string, string>(
    Array.isArray(props.displayValues) ? props.displayValues.map((d) => [d.value, d.label]) : []
  );
  const selectedChips: Array<{ value: string; label: string }> = isMultiple
    ? (typeof props.displayValues === 'function'
        ? props.displayValues(selectedValues)
        : selectedValues.map((v) => ({ value: v, label: dvLabelMap.get(v) || optLabelMap.get(v) || v })))
    : [];
  const rawMaxVisible = props.maxVisibleChips;
  const isAutoChips = rawMaxVisible === undefined;
  const isChipsWrapped = Boolean(isMultiple && !isAutoChips && (!Number.isFinite(rawMaxVisible) || rawMaxVisible <= 0));
  const hasFixedLimit = Boolean(isMultiple && !isAutoChips && Number.isFinite(rawMaxVisible) && rawMaxVisible > 0);
  const chipLimit = hasFixedLimit ? Math.floor(rawMaxVisible as number) : selectedChips.length;
  const visibleChips = isMultiple ? selectedChips.slice(0, chipLimit) : [];
  const hiddenChips = isMultiple ? selectedChips.slice(chipLimit) : [];
  const hiddenChipCount = Math.max(0, selectedChips.length - visibleChips.length);
  const hiddenChipLabels = hiddenChips.map((c) => c.label).join(', ');
  const maxLimit = typeof props.maxSelected === 'number' && props.maxSelected > 0 ? props.maxSelected : 0;
  const isMaxReached = Boolean(isMultiple && maxLimit > 0 && selectedValues.length >= maxLimit);
  const maxHintText = isMaxReached && props.maxSelectedHint ? String(props.maxSelectedHint) : '';
  const matched = options.find((o) => o.value === props.value);
  const valStr = String(props.value ?? '');
  const resolvedHint = typeof props.hint === 'function' ? props.hint(valStr) : (props.hint ?? '');
  const customDisplay =
    typeof props.displayValue === 'function'
      ? (valStr !== '' ? props.displayValue(valStr) : '')
      : (props.displayValue ?? '');
  const selectedLabel = matched ? matched.label : '';
  const hasValue = isMultiple ? selectedValues.length > 0 : valStr !== '';
  const displayText = isMultiple
    ? (selectedChips.length > 0 ? selectedChips.map((c) => c.label).join(', ') : (props.placeholder || 'Select option'))
    : (valStr !== '' ? (customDisplay || selectedLabel || valStr) : (props.placeholder || 'Select option'));
  return {
    hasError,
    isValidating: Boolean(props.validating),
    isOpen: Boolean(props.open || props.state === 'focus'),
    isMultiple,
    selectedValues,
    selectedChips,
    visibleChips,
    hiddenChipCount,
    hiddenChipLabels,
    isChipsWrapped,
    hasFixedChipLimit: hasFixedLimit,
    isMaxReached,
    maxHintText,
    hasValue,
    filtered,
    selectedLabel,
    displayText,
    helpText: hasErrorText ? props.errorMessage! : resolvedHint,
  };
}

export type DropdownSnapshot = ReturnType<typeof getDropdownState>;

const DEFAULT_LABEL_BY_MODE: Record<DatePickerMode, string> = {
  single: 'Date',
  range: 'Date range',
  month: 'Month',
  year: 'Year',
};

export interface DatePickerStateInput {
  id?: string;
  name?: string;
  mode?: DatePickerMode;
  editable?: boolean;
  state?: 'closed' | 'open' | 'default' | 'focus' | 'filled' | 'error' | 'disabled';
  open?: boolean;
  viewMode?: string;
  year?: number;
  month?: number;
  today?: string;
  value?: number | string;
  selectedYear?: number;
  selectedMonth?: number;
  startYear?: number;
  startMonth?: number;
  endYear?: number;
  endMonth?: number;
  endValue?: number;
  hoverYear?: number;
  hoverMonth?: number;
  hoverValue?: number;
  focusedDay?: number;
  /** Range mode: 0 = first panel holds focus, 1 = second panel. */
  focusedPanel?: number;
  minYear?: number;
  maxYear?: number;
  minDate?: string;
  maxDate?: string;
  disabledDate?: (date: DisabledDateContext) => boolean;
  yearGridTitle?: string;
  inputText?: string;
  displayValue?: string | ((date: DatePickerFormatArg) => string);
  placeholder?: string;
  label?: string;
  hint?: string | ((date: DatePickerFormatArg) => string);
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  disabled?: boolean;
  required?: boolean;
  showHint?: boolean;
  hintText?: boolean;
  showLabel?: boolean;
}

export function getDatePickerState(props: DatePickerStateInput) {
  const mode: DatePickerMode =
    props.mode === 'range' || props.mode === 'month' || props.mode === 'year'
      ? props.mode
      : 'single';
  const isDisabled = Boolean(props.disabled || props.state === 'disabled');
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage.trim() !== '');
  const hasError = Boolean(!isDisabled && (props.error || props.state === 'error' || hasErrorText));
  const isValidating = Boolean(props.validating);
  const isOpen = Boolean(!isDisabled && (props.open || props.state === 'open'));
  const today = resolveToday(props.today);
  const todayKey = toDateKey(today.year, today.month, today.day);

  const viewMode: DatePickerViewMode =
    props.viewMode === 'days' || props.viewMode === 'months' || props.viewMode === 'years'
      ? props.viewMode
      : mode === 'year'
        ? 'years'
        : mode === 'month'
          ? 'months'
          : 'days';

  const isRangeMode = mode === 'range';
  const isInputMode = Boolean(props.editable);
  const isBottomTriggerMode = false;

  const rawValStr = typeof props.value === 'string' ? props.value.trim() : '';
  const numericVal = typeof props.value === 'number' ? props.value : 0;
  const rangeParts = isRangeMode && rawValStr ? rawValStr.split(/\s*(?:–|—)\s*|\s+to\s+/) : [];
  const baseY = props.year || today.year;
  const baseM = props.month || today.month;
  const parsedRangeStart = rangeParts[0] ? parseDateInput(rangeParts[0], baseY, baseM, props.today) : null;
  const parsedValDate =
    !isRangeMode && rawValStr !== ''
      ? parseDateInput(rawValStr.replace(/\s\d{1,2}:\d{2}(?::\d{2})?$/, '').trimEnd(), baseY, baseM, props.today)
      : null;
  const minDateParsed = props.minDate ? parseDateInput(props.minDate, today.year, today.month, props.today) : null;
  const maxDateParsed = props.maxDate ? parseDateInput(props.maxDate, today.year, today.month, props.today) : null;
  const minDateKey = minDateParsed ? toDateKey(minDateParsed.year, minDateParsed.month, minDateParsed.day) : 0;
  const maxDateKey = maxDateParsed ? toDateKey(maxDateParsed.year, maxDateParsed.month, maxDateParsed.day) : 0;

  let initY = props.year || parsedValDate?.year || parsedRangeStart?.year || today.year;
  let initM = props.month || parsedValDate?.month || parsedRangeStart?.month || today.month;
  if (isRangeMode && !props.year && !props.month && maxDateParsed) {
    const rawNext = shiftYearMonth(initY, initM, 1);
    if (toDateKey(rawNext.year, rawNext.month, 1) > toDateKey(maxDateParsed.year, maxDateParsed.month, 1)) {
      const prevMax = shiftYearMonth(maxDateParsed.year, maxDateParsed.month, -1);
      if (!minDateKey || toDateKey(prevMax.year, prevMax.month, 31) >= minDateKey) {
        initY = prevMax.year;
        initM = prevMax.month;
      }
    }
  }
  const cal = getCalendarDays(initY, initM);
  const nextYM = shiftYearMonth(cal.year, cal.month, 1);
  const parsedRangeEnd = rangeParts[1] ? parseDateInput(rangeParts[1], nextYM.year, nextYM.month, props.today) : null;

  const defaultSelectedDay = isRangeMode ? (typeof props.value === 'string' && rawValStr === '' ? 0 : 25) : 1;
  const activeDay =
    numericVal > 0
      ? numericVal
      : parsedRangeStart
        ? parsedRangeStart.day
        : parsedValDate
          ? parsedValDate.day
          : defaultSelectedDay;
  const selY =
    props.selectedYear && props.selectedYear > 1900
      ? props.selectedYear
      : parsedValDate
        ? parsedValDate.year
        : cal.year;
  const selM =
    props.selectedMonth && props.selectedMonth >= 1 && props.selectedMonth <= 12
      ? props.selectedMonth
      : parsedValDate
        ? parsedValDate.month
        : cal.month;
  const parsedFromInput =
    props.inputText && props.inputText.trim() !== '' && numericVal <= 0 && !parsedValDate
      ? parseDateInput(props.inputText, cal.year, cal.month, props.today)
      : null;
  const effSelY = parsedFromInput ? parsedFromInput.year : selY;
  const effSelM = parsedFromInput ? parsedFromInput.month : selM;
  const effDay = numericVal > 0 ? numericVal : parsedValDate ? parsedValDate.day : parsedFromInput ? parsedFromInput.day : activeDay;
  const startY = props.startYear && props.startYear > 1900 ? props.startYear : parsedRangeStart ? parsedRangeStart.year : selY;
  const startM = props.startMonth && props.startMonth >= 1 && props.startMonth <= 12 ? props.startMonth : parsedRangeStart ? parsedRangeStart.month : selM;
  const endY = props.endYear && props.endYear > 1900 ? props.endYear : parsedRangeEnd ? parsedRangeEnd.year : nextYM.year;
  const endM = props.endMonth && props.endMonth >= 1 && props.endMonth <= 12 ? props.endMonth : parsedRangeEnd ? parsedRangeEnd.month : nextYM.month;
  const endD =
    props.endValue !== undefined && props.endValue >= 0
      ? (typeof props.value === 'string' && rawValStr === '' && !props.selectedYear ? 0 : props.endValue)
      : parsedRangeEnd
        ? parsedRangeEnd.day
        : 9;
  const isHoveringEnd = isRangeMode && endD === 0 && Boolean(props.hoverValue && props.hoverValue > 0);
  const effEndY = isHoveringEnd ? (props.hoverYear && props.hoverYear > 1900 ? props.hoverYear : cal.year) : endY;
  const effEndM = isHoveringEnd ? (props.hoverMonth && props.hoverMonth >= 1 && props.hoverMonth <= 12 ? props.hoverMonth : cal.month) : endM;
  const effEndD = isHoveringEnd ? props.hoverValue! : endD;

  const rangeStartKey = isRangeMode && activeDay > 0 ? toDateKey(startY, startM, activeDay) : 0;
  const rangeEndKey = isRangeMode && effEndD > 0 ? toDateKey(effEndY, effEndM, effEndD) : 0;
  const hasSingleSelection = numericVal > 0 || Boolean(parsedValDate) || Boolean(parsedFromInput);
  const selectedKey = !isRangeMode && hasSingleSelection ? toDateKey(effSelY, effSelM, effDay) : 0;

  const pad2 = (value: number) => String(value).padStart(2, '0');
  const rawMonthMatch = rawValStr.match(/^(\d{4})-(\d{1,2})$/);
  const rawYearMatch = rawValStr.match(/^(\d{4})$/);
  const pickedYear =
    rawMonthMatch ? parseInt(rawMonthMatch[1]!, 10)
      : rawYearMatch ? parseInt(rawYearMatch[1]!, 10)
        : props.selectedYear && props.selectedYear > 1900 ? props.selectedYear
          : props.year && props.year > 1900 ? props.year
            : today.year;
  const pickedMonth =
    rawMonthMatch ? Math.min(12, Math.max(1, parseInt(rawMonthMatch[2]!, 10)))
      : props.selectedMonth && props.selectedMonth >= 1 && props.selectedMonth <= 12 ? props.selectedMonth
        : props.month && props.month >= 1 && props.month <= 12 ? props.month
          : today.month;
  const hasMonthSelection = Boolean(rawMonthMatch || (props.selectedMonth && props.selectedMonth >= 1 && props.selectedMonth <= 12));
  const hasYearSelection = Boolean(rawYearMatch || (props.selectedYear && props.selectedYear > 1900));
  const hasRangeStartSelection = isRangeMode && (Boolean(parsedRangeStart) || numericVal > 0);
  const hasRangeEndSelection = isRangeMode && (Boolean(parsedRangeEnd) || (numericVal > 0 && Boolean(props.endValue && props.endValue > 0)));
  const formValue = isRangeMode
    ? hasRangeStartSelection && hasRangeEndSelection
      ? `${startY}-${pad2(startM)}-${pad2(activeDay)}/${endY}-${pad2(endM)}-${pad2(endD)}`
      : ''
    : mode === 'month'
      ? hasMonthSelection ? `${pickedYear}-${pad2(pickedMonth)}` : ''
      : mode === 'year'
        ? hasYearSelection ? String(pickedYear) : ''
        : hasSingleSelection ? `${effSelY}-${pad2(effSelM)}-${pad2(effDay)}` : '';

  const firstPanel = buildCalendarPanel(cal.year, cal.month, {
    selectedKey,
    rangeStartKey,
    rangeEndKey,
    todayKey,
    focusedDay: props.focusedPanel === 1 ? undefined : props.focusedDay,
    tabbable: !isRangeMode || props.focusedPanel !== 1,
    idPrefix: props.id,
    showPrev: true,
    showNext: !isRangeMode,
    minDateKey,
    maxDateKey,
    disabledDate: props.disabledDate,
  });
  const panels = isRangeMode
    ? [
        firstPanel,
        buildCalendarPanel(nextYM.year, nextYM.month, {
          selectedKey: 0,
          rangeStartKey,
          rangeEndKey,
          todayKey,
          focusedDay: props.focusedPanel === 1 ? props.focusedDay : undefined,
          tabbable: props.focusedPanel === 1,
          idPrefix: props.id,
          showPrev: false,
          showNext: true,
          minDateKey,
          maxDateKey,
          disabledDate: props.disabledDate,
        }),
      ]
    : [firstPanel];

  const legacyCells = [
    ...cal.leadingBlanks.map((i) => ({ key: `b-${i}`, day: 0, isBlank: true, isSelected: false })),
    ...cal.days.map((day) => ({ key: `d-${day}`, day, isBlank: false, isSelected: hasSingleSelection && day === effDay })),
  ];

  const selectedYearForGrid = selY;
  const effDate = { year: effSelY, month: effSelM, day: effDay || today.day };
  const dateStr = formatHumanDate(effDate.year, effDate.month, effDate.day);
  const startDateStr = formatHumanDate(isRangeMode ? startY : selY, isRangeMode ? startM : selM, activeDay || 1);
  const endDateStr = endD > 0 ? formatHumanDate(endY, endM, endD) : '';
  const rangeStr = endDateStr ? `${startDateStr} – ${endDateStr}` : `${startDateStr} – ...`;
  const monthStr = `${MONTH_NAMES[selM - 1]} ${selY}`;
  const yearStr = String(selectedYearForGrid);
  const formatArg = createDatePickerFormatArg({
    year: mode === 'year' ? selectedYearForGrid : effDate.year,
    month: effDate.month,
    day: effDate.day,
    iso: formatDateDisplay(effDate.year, effDate.month, hasSingleSelection ? effDay : effDate.day),
    formatted: mode === 'year' ? yearStr : mode === 'month' ? monthStr : isRangeMode ? rangeStr : dateStr,
    time: '00:00:00',
    startDate: isRangeMode && activeDay > 0 ? new Date(startY, startM - 1, activeDay) : (hasSingleSelection ? new Date(effDate.year, effDate.month - 1, effDate.day) : null),
    endDate: isRangeMode && endD > 0 ? new Date(endY, endM - 1, endD) : null,
    range: rangeStr,
    mode,
    hasValue: isRangeMode ? activeDay > 0 : (mode === 'year' || mode === 'month' || hasSingleSelection),
  });
  const customDisplay =
    typeof props.displayValue === 'function'
      ? (formatArg.hasValue ? props.displayValue(formatArg) : '')
      : (props.displayValue || '');
  const formattedSingle = formatDateDisplay(effSelY, effSelM, hasSingleSelection ? effDay : 0, customDisplay);
  let displayText = formattedSingle;
  let hasValue = formattedSingle !== '';

  if (isRangeMode) {
    if (activeDay <= 0 && (!customDisplay || customDisplay.trim() === '')) {
      displayText = props.placeholder && props.placeholder.trim() !== '' ? props.placeholder : 'Select date range';
      hasValue = false;
    } else {
      const defaultRangeText =
        endD > 0
          ? `${MONTH_ABBR[startM - 1]} ${String(activeDay).padStart(2, '0')}, ${startY} – ${MONTH_ABBR[endM - 1]} ${String(endD).padStart(2, '0')}, ${endY}`
          : `${MONTH_ABBR[startM - 1]} ${String(activeDay).padStart(2, '0')}, ${startY} – ...`;
      displayText = customDisplay && customDisplay.trim() !== '' ? customDisplay : defaultRangeText;
      hasValue = true;
    }
  } else if (mode === 'year') {
    displayText = customDisplay && customDisplay.trim() !== '' ? customDisplay : String(selectedYearForGrid);
    hasValue = true;
  } else if (mode === 'month') {
    displayText = customDisplay || `${MONTH_NAMES[selM - 1]} ${selY}`;
    hasValue = true;
  } else if (formattedSingle === '') {
    displayText = props.placeholder && props.placeholder.trim() !== ''
      ? props.placeholder
      : 'Select a date';
    hasValue = false;
  }

  const inputText =
    props.inputText === '' && (numericVal === -1 || (typeof props.value === 'string' && rawValStr === ''))
      ? ''
      : props.inputText !== undefined && props.inputText !== ''
        ? props.inputText
        : customDisplay || (hasSingleSelection ? formatHumanDate(effSelY, effSelM, effDay) : '');

  const resolvedLabel =
    props.label && props.label.trim() !== ''
      ? props.label
      : DEFAULT_LABEL_BY_MODE[mode];
  const hasLabel = Boolean(props.showLabel !== false && resolvedLabel !== '');
  const defaultHint =
    isRangeMode
      ? endDateStr
        ? `Selected range: ${rangeStr}.`
        : `Start date: ${startDateStr} — select an end date.`
      : mode === 'year'
        ? `Selected year: ${yearStr}.`
        : mode === 'month'
          ? `Selected month: ${monthStr}.`
          : hasSingleSelection
            ? `Selected date: ${dateStr}.`
            : 'Select a date from the calendar.';
  const rawHint =
    typeof props.hint === 'function'
      ? props.hint(formatArg)
      : props.hint && props.hint.trim() !== ''
        ? props.hint
        : defaultHint;
  const resolvedHint = hasErrorText ? props.errorMessage! : rawHint;
  const showHintText = Boolean(
    hasErrorText ||
    props.showHint ||
    props.hintText ||
    typeof props.hint === 'function' ||
    (typeof props.hint === 'string' && props.hint.trim() !== '')
  );

  const isGridMode = viewMode === 'years' || viewMode === 'months';
  const gridTitle =
    viewMode === 'years'
      ? (props.yearGridTitle && props.yearGridTitle.trim() !== '' ? props.yearGridTitle : 'Select Year')
      : `${MONTH_NAMES[cal.month - 1]} ${cal.year}`;
  const rawMinYear = props.minYear && props.minYear > 0 ? props.minYear : 1904;
  const effMinYear = minDateParsed ? Math.max(rawMinYear, minDateParsed.year) : rawMinYear;
  const rawMaxYear = props.maxYear && props.maxYear > 0 ? props.maxYear : 0;
  const effMaxYear = maxDateParsed ? (rawMaxYear > 0 ? Math.min(rawMaxYear, maxDateParsed.year) : maxDateParsed.year) : rawMaxYear;
  const yearGridBase = cal.year;
  const rawYearEntries = getYearGridEntries(selectedYearForGrid, yearGridBase);
  const gridEntries =
    viewMode === 'years'
      ? rawYearEntries.map((y) => ({
          key: y.key,
          value: y.year,
          label: y.label,
          isSelected: y.isSelected,
          disabled: y.year < effMinYear || (effMaxYear > 0 && y.year > effMaxYear),
        }))
      : getMonthGridEntries(selM).map((m) => ({
          key: m.key,
          value: m.month,
          label: m.label,
          isSelected: m.isSelected,
          disabled:
            (minDateKey > 0 && toDateKey(cal.year, m.month, 31) < minDateKey) ||
            (maxDateKey > 0 && toDateKey(cal.year, m.month, 1) > maxDateKey),
        }));
  const firstGridYear = rawYearEntries[0]?.year ?? 1904;
  const lastGridYear = rawYearEntries[rawYearEntries.length - 1]?.year ?? 2029;
  const canStepPrev =
    viewMode === 'years'
      ? firstGridYear > effMinYear
      : viewMode === 'months'
        ? cal.year > effMinYear
        : minDateParsed
          ? toDateKey(cal.year, cal.month, 1) > toDateKey(minDateParsed.year, minDateParsed.month, 1)
          : cal.year > effMinYear || (cal.year === effMinYear && cal.month > 1);
  const lastVisibleYM = isRangeMode ? nextYM : { year: cal.year, month: cal.month };
  const canStepNext =
    viewMode === 'years'
      ? (effMaxYear <= 0 ? true : lastGridYear < effMaxYear)
      : viewMode === 'months'
        ? (effMaxYear <= 0 ? true : cal.year < effMaxYear)
        : maxDateParsed
          ? toDateKey(lastVisibleYM.year, lastVisibleYM.month, 1) < toDateKey(maxDateParsed.year, maxDateParsed.month, 1)
          : (effMaxYear <= 0 ? true : lastVisibleYM.year < effMaxYear || (lastVisibleYM.year === effMaxYear && lastVisibleYM.month < 12));

  return {
    mode,
    isOpen,
    hasError,
    isDisabled,
    isValidating,
    viewMode,
    isGridMode,
    gridTitle,
    gridEntries,
    canStepPrev,
    canStepNext,
    isRangeMode,
    isInputMode,
    isBottomTriggerMode,
    weekdays: WEEKDAY_LABELS,
    monthLabel: cal.monthLabel,
    monthShortLabel: cal.monthShortLabel,
    yearLabel: String(cal.year),
    focusedDay: (panels[props.focusedPanel === 1 ? 1 : 0] || firstPanel).focusedDay,
    cells: legacyCells,
    panels,
    monthEntries: getMonthGridEntries(selM),
    yearEntries: rawYearEntries,
    hasValue,
    formValue,
    displayText,
    inputText,
    resolvedLabel,
    hasLabel,
    resolvedHint,
    showHintText,
  };
}

export type DatePickerSnapshot = ReturnType<typeof getDatePickerState>;

export interface TimePickerOption<T = number> {
  value: T;
  selectValue: T | { value: T; end: boolean };
  label: string;
  isSelected: boolean;
  disabled: boolean;
}

export interface TimePickerPanel {
  key: 'start' | 'end';
  label: string;
  isEnd: boolean;
  hourOptions: TimePickerOption<number>[];
  minuteOptions: TimePickerOption<number>[];
  secondOptions: TimePickerOption<number>[];
  periodOptions: TimePickerOption<'AM' | 'PM'>[];
}

export interface TimePickerStateInput {
  id?: string;
  name?: string;
  mode?: TimePickerMode;
  value?: string | unknown[];
  defaultValue?: string;
  editable?: boolean;
  inputText?: string;
  format?: 'HH:mm' | 'HH:mm:ss';
  use12Hours?: boolean;
  stepMinute?: number;
  minuteStep?: number;
  secondStep?: number;
  hourStep?: number;
  label?: string;
  showLabel?: boolean;
  placeholder?: string;
  hint?: string | ((time: TimePickerFormatArg) => string);
  showHint?: boolean;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  open?: boolean;
  state?: 'default' | 'open' | 'disabled' | 'error';
  selectedHour?: number;
  selectedMinute?: number;
  selectedSecond?: number;
  selectedPeriod?: 'AM' | 'PM';
  endHour?: number;
  endMinute?: number;
  endSecond?: number;
  endPeriod?: 'AM' | 'PM';
  minTime?: string;
  maxTime?: string;
  disabledTime?: (time: DisabledTimeContext) => boolean;
}

export function getTimePickerState(props: TimePickerStateInput) {
  const mode: TimePickerMode = props.mode === 'range' ? 'range' : 'single';
  const isRangeMode = mode === 'range';
  const isDisabled = Boolean(props.disabled || props.state === 'disabled');
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage.trim() !== '');
  const hasError = Boolean(!isDisabled && (props.error || props.state === 'error' || hasErrorText));
  const isValidating = Boolean(props.validating);
  const isOpen = Boolean(!isDisabled && (props.open || props.state === 'open'));
  const resolvedLabel = props.label || '';
  const hasLabel = Boolean(props.showLabel !== false && resolvedLabel.trim() !== '');
  const format: 'HH:mm' | 'HH:mm:ss' = props.format === 'HH:mm:ss' ? 'HH:mm:ss' : 'HH:mm';
  const use12Hours = Boolean(props.use12Hours);
  const isInputMode = Boolean(props.editable);
  const hourStep = Math.max(1, Math.min(24, props.hourStep || 1));
  const minuteStep = Math.max(1, Math.min(60, props.minuteStep || props.stepMinute || 1));
  const secondStep = Math.max(1, Math.min(60, props.secondStep || 1));

  const rawVal = (props.value !== undefined ? String(props.value) : (props.defaultValue !== undefined ? String(props.defaultValue) : '')).trim();
  const rangeParts = isRangeMode && rawVal ? rawVal.split(/\s*(?:–|—|-)\s*|\s+(?:to|s\/d)\s+/i) : [];
  const parsed = !isRangeMode ? parseTimeInput(rawVal) : (rangeParts[0] ? parseTimeInput(rangeParts[0]) : null);
  const parsedEnd = isRangeMode && rangeParts[1] ? parseTimeInput(rangeParts[1]) : null;
  const hasStartValue = Boolean(parsed || (isRangeMode && props.selectedHour !== undefined && props.selectedHour >= 0));
  const hasEndValue = isRangeMode && Boolean(parsedEnd || (props.endHour !== undefined && props.endHour >= 0));
  const hasValue = isRangeMode ? Boolean(hasStartValue && hasEndValue) : Boolean(parsed);

  const selH = props.selectedHour !== undefined && props.selectedHour >= 0 && props.selectedHour <= 23
    ? props.selectedHour
    : (parsed ? parsed.hour : (use12Hours ? 12 : (isRangeMode ? 9 : 0)));
  const selM = props.selectedMinute !== undefined && props.selectedMinute >= 0 && props.selectedMinute <= 59
    ? props.selectedMinute
    : (parsed ? parsed.minute : 0);
  const selS = props.selectedSecond !== undefined && props.selectedSecond >= 0 && props.selectedSecond <= 59
    ? props.selectedSecond
    : (parsed ? parsed.second : 0);

  const endH = props.endHour !== undefined && props.endHour >= 0 && props.endHour <= 23
    ? props.endHour
    : (parsedEnd ? parsedEnd.hour : Math.min(23, selH + 1));
  const endM = props.endMinute !== undefined && props.endMinute >= 0 && props.endMinute <= 59
    ? props.endMinute
    : (parsedEnd ? parsedEnd.minute : selM);
  const endS = props.endSecond !== undefined && props.endSecond >= 0 && props.endSecond <= 59
    ? props.endSecond
    : (parsedEnd ? parsedEnd.second : selS);

  const h12 = selH % 12 === 0 ? 12 : selH % 12;
  const period: 'AM' | 'PM' = props.selectedPeriod || (selH >= 12 ? 'PM' : 'AM');
  const endPeriod: 'AM' | 'PM' = props.endPeriod || (endH >= 12 ? 'PM' : 'AM');

  const startFormatted = formatTimeDisplay(selH, selM, selS, format, use12Hours);
  const endFormatted = formatTimeDisplay(endH, endM, endS, format, use12Hours);
  const startIso = `${String(selH).padStart(2, '0')}:${String(selM).padStart(2, '0')}:${String(selS).padStart(2, '0')}`;
  const endIso = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}:${String(endS).padStart(2, '0')}`;
  const formattedValue = isRangeMode
    ? (hasValue ? `${startFormatted} – ${endFormatted}` : '')
    : (hasValue ? formatTimeDisplay(parsed!.hour, parsed!.minute, parsed!.second, format, use12Hours) : '');
  const iso = isRangeMode
    ? (hasValue ? `${startIso}/${endIso}` : '')
    : (hasValue ? `${String(parsed!.hour).padStart(2, '0')}:${String(parsed!.minute).padStart(2, '0')}:${String(parsed!.second).padStart(2, '0')}` : '');
  const formValue = isRangeMode
    ? (hasValue ? (format === 'HH:mm:ss' ? `${startIso}/${endIso}` : `${startIso.slice(0, 5)}/${endIso.slice(0, 5)}`) : '')
    : (hasValue ? (format === 'HH:mm:ss' ? iso : iso.slice(0, 5)) : '');

  const formatArg = createTimePickerFormatArg({
    hour: selH,
    minute: selM,
    second: selS,
    hour12: h12,
    period,
    formatted: formattedValue,
    iso,
    startTime: hasStartValue ? startFormatted : '',
    endTime: hasEndValue ? endFormatted : '',
    range: formattedValue,
    mode,
    hasValue,
  });

  const customDisplay = typeof props.hint === 'function' ? props.hint(formatArg) : '';
  const resolvedHint = hasErrorText ? props.errorMessage! : (customDisplay || (typeof props.hint === 'string' ? props.hint : ''));
  const showHintText = Boolean(props.showHint || hasErrorText || typeof props.hint === 'function');

  const maxParsed = props.maxTime ? parseTimeInput(props.maxTime) : null;
  const maxBoundSec = maxParsed ? toTimeSeconds(maxParsed.hour, maxParsed.minute, maxParsed.second) : Number.POSITIVE_INFINITY;
  const disabledTimeFn = typeof props.disabledTime === 'function' ? props.disabledTime : null;

  const buildPanel = (
    key: 'start' | 'end',
    label: string,
    isEnd: boolean,
    pH: number,
    pM: number,
    pS: number,
    pPeriod: 'AM' | 'PM',
    pHasSel: boolean,
    effMinStr?: string
  ): TimePickerPanel => {
    const minP = effMinStr ? parseTimeInput(effMinStr) : null;
    const minBoundSec = minP ? toTimeSeconds(minP.hour, minP.minute, minP.second) : -1;
    const isPanelTimeDisabled = (h: number, m: number, s: number): boolean => {
      const ch = Math.max(0, Math.min(23, h));
      const cm = Math.max(0, Math.min(59, m));
      const cs = Math.max(0, Math.min(59, s));
      const curSec = toTimeSeconds(ch, cm, cs);
      if (curSec < minBoundSec) return true;
      if (curSec > maxBoundSec) return true;
      if (disabledTimeFn) {
        const iso = `${String(ch).padStart(2, '0')}:${String(cm).padStart(2, '0')}:${String(cs).padStart(2, '0')}`;
        return Boolean(disabledTimeFn({ hour: ch, minute: cm, second: cs, iso }));
      }
      return false;
    };
    const isHourDis = (h24: number): boolean => {
      if (minP && h24 < minP.hour) return true;
      if (maxParsed && h24 > maxParsed.hour) return true;
      if (disabledTimeFn) {
        for (let m = 0; m < 60; m += minuteStep) {
          if (!isPanelTimeDisabled(h24, m, 0)) return false;
        }
        return true;
      }
      return false;
    };
    const wrapVal = <T,>(v: T): T | { value: T; end: boolean } => (isEnd ? { value: v, end: true } : v);
    const hrs: TimePickerOption<number>[] = [];
    if (use12Hours) {
      for (let h = 1; h <= 12; h++) {
        const active24 = pPeriod === 'PM' ? (h === 12 ? 12 : h + 12) : (h === 12 ? 0 : h);
        hrs.push({
          value: active24,
          selectValue: wrapVal(active24),
          label: String(h).padStart(2, '0'),
          isSelected: pHasSel && pH === active24,
          disabled: isHourDis(active24),
        });
      }
    } else {
      for (let h = 0; h < 24; h += hourStep) {
        hrs.push({
          value: h,
          selectValue: wrapVal(h),
          label: String(h).padStart(2, '0'),
          isSelected: pHasSel && pH === h,
          disabled: isHourDis(h),
        });
      }
    }
    const mins: TimePickerOption<number>[] = [];
    for (let m = 0; m < 60; m += minuteStep) {
      const minCheckSec = format === 'HH:mm:ss' ? pS : (minP && pH === minP.hour && m === minP.minute ? minP.second : 0);
      mins.push({
        value: m,
        selectValue: wrapVal(m),
        label: String(m).padStart(2, '0'),
        isSelected: pHasSel && pM === m,
        disabled: isPanelTimeDisabled(pH, m, minCheckSec),
      });
    }
    const secs: TimePickerOption<number>[] = [];
    if (format === 'HH:mm:ss') {
      for (let s = 0; s < 60; s += secondStep) {
        secs.push({
          value: s,
          selectValue: wrapVal(s),
          label: String(s).padStart(2, '0'),
          isSelected: pHasSel && pS === s,
          disabled: isPanelTimeDisabled(pH, pM, s),
        });
      }
    }
    const periods: TimePickerOption<'AM' | 'PM'>[] = [
      { value: 'AM', selectValue: wrapVal('AM' as const), label: 'AM', isSelected: pHasSel && pPeriod === 'AM', disabled: Boolean(minP && minP.hour >= 12) },
      { value: 'PM', selectValue: wrapVal('PM' as const), label: 'PM', isSelected: pHasSel && pPeriod === 'PM', disabled: Boolean(maxParsed && maxParsed.hour < 12) },
    ];
    return { key, label, isEnd, hourOptions: hrs, minuteOptions: mins, secondOptions: secs, periodOptions: periods };
  };

  const minParsed = props.minTime ? parseTimeInput(props.minTime) : null;
  const startSec = toTimeSeconds(selH, selM, selS);
  const minSec = minParsed ? toTimeSeconds(minParsed.hour, minParsed.minute, minParsed.second) : -1;
  const endMinTime = hasStartValue && startSec > minSec ? startIso : props.minTime;

  const startPanel = buildPanel('start', 'Start', false, selH, selM, selS, period, isRangeMode ? hasStartValue : hasValue, props.minTime);
  const panels: TimePickerPanel[] = isRangeMode
    ? [startPanel, buildPanel('end', 'End', true, endH, endM, endS, endPeriod, hasEndValue, endMinTime)]
    : [startPanel];

  return {
    mode,
    isRangeMode,
    isDisabled,
    hasError,
    isValidating,
    isOpen,
    resolvedLabel,
    hasLabel,
    hasValue,
    isInputMode,
    inputText: props.inputText !== undefined ? props.inputText : (hasValue ? formattedValue : ''),
    displayText: formattedValue || (props.placeholder && props.placeholder !== 'Select time' ? props.placeholder : (isRangeMode ? 'Select time range' : (props.placeholder ?? 'Select time'))) || (use12Hours ? '12:00 AM' : '00:00'),
    iso,
    formValue,
    format,
    use12Hours,
    hour: selH,
    minute: selM,
    second: selS,
    period,
    endHour: endH,
    endMinute: endM,
    endSecond: endS,
    endPeriod,
    showHintText,
    resolvedHint,
    panels,
    hourOptions: startPanel.hourOptions,
    minuteOptions: startPanel.minuteOptions,
    secondOptions: startPanel.secondOptions,
    periodOptions: startPanel.periodOptions,
    formatArg,
  };
}

export type TimePickerSnapshot = ReturnType<typeof getTimePickerState>;

export function getFileState<T extends { id: string; name: string; status: string } = { id: string; name: string; status: string }>(props: {
  fileName?: string;
  value?: string | unknown[];
  placeholder?: string;
  fileCount?: string | ((count: number) => string);
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  hint?: string | ((fileName: string) => string);
  files?: T[];
  state?: string;
}) {
  const hasErrorText = Boolean(props.errorMessage && props.errorMessage !== '');
  const hasError = Boolean(props.error || props.state === 'error' || hasErrorText);
  const rawFileName = typeof props.fileName === 'string' ? props.fileName.trim() : '';
  const rawValue = typeof props.value === 'string' ? props.value.trim() : '';
  const effFileName = rawFileName !== '' ? rawFileName : rawValue;
  const hasFile = Boolean(effFileName !== '');
  const files = Array.isArray(props.files) ? props.files : [];
  const resolvedHint = typeof props.hint === 'function' ? props.hint(effFileName) : (props.hint ?? '');
  const resolvedFileCount = typeof props.fileCount === 'function' ? props.fileCount(files.length) : (props.fileCount ?? '');
  return {
    hasError,
    isValidating: Boolean(props.validating),
    hasFile,
    helpText: hasErrorText ? props.errorMessage! : resolvedHint,
    displayName: hasFile ? effFileName : (props.placeholder || 'No file chosen'),
    resolvedFileCount,
    files,
  };
}

export type FileSnapshot = ReturnType<typeof getFileState>;

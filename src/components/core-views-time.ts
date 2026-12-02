import {
  createTimePickerFormatArg,
  formatTimeDisplay,
  parseTimeInput,
  toTimeSeconds,
  type DisabledTimeContext,
  type TimePickerFormatArg,
  type TimePickerMode,
} from './core-date.js';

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
  const minuteStep = Math.max(1, Math.min(60, props.minuteStep || 1));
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

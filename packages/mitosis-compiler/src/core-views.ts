import { clampPercent } from './core-a11y.js';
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

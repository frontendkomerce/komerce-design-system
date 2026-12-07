import { focusSiblingInput } from './core-a11y.js';

export function computeOtpDigits(value = '', length = 6): string[] {
  const safeLen = Math.max(1, length || 6), raw = String(value ?? '');
  return Array.from({ length: safeLen }, (_, idx) => (raw[idx] && raw[idx] !== ' ' ? raw[idx]! : ''));
}

export function applyOtpChar(value = '', index = 0, rawChar = '', length = 6): string {
  const safeLen = Math.max(1, length || 6);
  const slots = Array.from({ length: safeLen }, (_, idx) => value[idx] ?? ' ');
  const clean = String(rawChar ?? '').replace(/\s/g, '');
  slots[index] = clean ? clean[clean.length - 1]! : ' ';
  return slots.join('').replace(/\s+$/, '');
}

export function applyOtpPasteString(pasted = '', length = 6): string {
  return String(pasted ?? '').replace(/\s/g, '').slice(0, Math.max(1, length || 6));
}

type EmitOrFn<T> = (val: T) => void;
function callOrEmit<T>(cb: EmitOrFn<T> | undefined, val: T): void {
  if (typeof cb === 'function') cb(val);
}

export function handleOtpInputEvent(event: unknown, index: number, currentValue: string | undefined, length: number, onChange?: EmitOrFn<string>): void {
  const raw = (event as { target?: { value?: string } })?.target?.value ?? '';
  callOrEmit(onChange, applyOtpChar(currentValue ?? '', index, raw, length));
  if (raw && index < length - 1) focusSiblingInput(event, 1);
}

export function handleOtpKeyDownEvent(
  event: { key?: string; preventDefault?: () => void; currentTarget?: unknown },
  index: number, currentValue: string | undefined, length: number, onChange?: EmitOrFn<string>
): void {
  const digits = computeOtpDigits(currentValue, length);
  if (event?.key === 'Backspace' && !digits[index] && index > 0) {
    event.preventDefault?.(); callOrEmit(onChange, applyOtpChar(currentValue ?? '', index - 1, '', length)); focusSiblingInput(event, -1);
  } else if (event?.key === 'ArrowLeft' && index > 0) {
    event.preventDefault?.(); focusSiblingInput(event, -1);
  } else if (event?.key === 'ArrowRight' && index < length - 1) {
    event.preventDefault?.(); focusSiblingInput(event, 1);
  }
}

export function handleOtpPasteEvent(
  event: { preventDefault?: () => void; clipboardData?: { getData?: (t: string) => string } },
  length: number, onChange?: EmitOrFn<string>
): void {
  const text = event?.clipboardData?.getData?.('text') ?? '';
  if (text) { event.preventDefault?.(); callOrEmit(onChange, applyOtpPasteString(text, length)); }
}

export type DropdownOptionInput = string | { label: string; value: string; disabled?: boolean };
export interface DropdownOptionEntry { label: string; value: string; selected: boolean; disabled: boolean }

export function filterDropdownOptions<T extends { label: string; value: string }>(options: T[] = [], query = ''): T[] {
  const q = String(query ?? '').trim().toLowerCase();
  return !q ? options || [] : (options || []).filter((opt) => opt.label.toLowerCase().includes(q));
}

export function getDropdownOptions(
  options: ReadonlyArray<DropdownOptionInput> = [], query = '', selectedValue: string | string[] = '', maxSelected = 0
): DropdownOptionEntry[] {
  const selectedArr = Array.isArray(selectedValue) ? selectedValue : [selectedValue];
  const isMax = Array.isArray(selectedValue) && maxSelected > 0 && selectedArr.length >= maxSelected;
  const normalized = (options || []).map((item) => {
    const val = typeof item === 'string' ? item : item.value;
    const label = typeof item === 'string' ? item : item.label;
    const selected = selectedArr.includes(val);
    const baseDisabled = typeof item === 'string' ? false : Boolean(item.disabled);
    return { label, value: val, selected, disabled: baseDisabled || (isMax && !selected) };
  });
  return filterDropdownOptions(normalized, query);
}

export function handleTextInput(event: unknown, disabled?: boolean, onValueChange?: EmitOrFn<string>, onChange?: EmitOrFn<unknown>): void {
  if (disabled) return;
  callOrEmit(onValueChange, String((event as { target?: { value?: string } })?.target?.value ?? ''));
  callOrEmit(onChange, event);
}

export type FormValidationMode = 'onTouched' | 'onChange' | 'onBlur' | 'onSubmit';

type FormPrimitive = string | number | boolean | bigint | symbol | null | undefined | Date | File | Blob;
type IsAny<T> = 0 extends 1 & T ? true : false;
type PrevDepth = [never, 0, 1, 2, 3];

export type FieldPath<T, D extends number = 3> = IsAny<T> extends true
  ? string
  : [D] extends [never]
    ? never
    : T extends FormPrimitive
      ? never
      : T extends ReadonlyArray<infer U>
        ? U extends FormPrimitive
          ? never
          : `${number}` | `${string}` | `${number}.${FieldPath<U, PrevDepth[D]>}` | `${string}.${FieldPath<U, PrevDepth[D]>}`
        : T extends Record<string, any>
          ? string extends keyof T
            ? string
            : {
                [K in keyof T & string]: T[K] extends FormPrimitive
                  ? K
                  : K | `${K}.${FieldPath<T[K], PrevDepth[D]>}`;
              }[keyof T & string]
          : string;

export type FieldValue<T, P extends string> = IsAny<T> extends true
  ? any
  : P extends keyof T
    ? T[P]
    : P extends `${infer K}.${infer Rest}`
      ? K extends keyof T
        ? FieldValue<T[K], Rest>
        : T extends ReadonlyArray<infer U>
          ? FieldValue<U, Rest>
          : any
      : T extends ReadonlyArray<infer U>
        ? U
        : any;

export type FormErrors<T extends Record<string, any> = Record<string, any>> = Partial<
  Record<FieldPath<T> | '', string>
>;

export interface FormValidatorContext<T extends Record<string, any> = Record<string, any>> {
  signal: AbortSignal;
  paths?: readonly FieldPath<T>[];
}

export type FormValidator<T extends Record<string, any> = Record<string, any>> = (
  values: T,
  ctx: FormValidatorContext<T>
) => FormErrors<T> | Promise<FormErrors<T>> | void;

export type FormValidateFilter<T extends Record<string, any> = Record<string, any>> =
  | FieldPath<T>
  | readonly FieldPath<T>[]
  | ((path: string) => boolean);

export interface FormValidateResult<T extends Record<string, any> = Record<string, any>> {
  valid: boolean;
  errors: FormErrors<T>;
}

export interface FormStateSnapshot {
  submitting: boolean;
  formError: string;
  dirty: boolean;
}

export type FormBindFieldOptions<V = any> =
  | { type?: 'value' }
  | { type: 'checkbox' }
  | { type: 'radio'; value: V };

export interface FormFieldBinding<V = any> {
  name: string;
  value: V;
  errorMessage: string;
  error: boolean;
  validating: boolean;
  required?: boolean;
  maxLength?: number;
  onValueChange: (val: V) => void;
  onBlur: () => void;
}

export interface FormCheckboxBinding {
  name: string;
  checked: boolean;
  errorMessage: string;
  error: boolean;
  required?: boolean;
  onCheckedChange: (checked: boolean) => void;
  onBlur: () => void;
}

export interface FormRadioBinding {
  name: string;
  value: string;
  checked: boolean;
  errorMessage: string;
  error: boolean;
  required?: boolean;
  onValueChange: () => void;
  onChange: () => void;
  onBlur: () => void;
}

export interface FormFieldRule<V = string, All = Record<string, any>> {
  required?: boolean | string;
  minLength?: number | { value: number; message: string };
  maxLength?: number | { value: number; message: string };
  pattern?: RegExp | { value: RegExp; message: string };
  validate?: (value: V, values: All) => string | null | undefined;
  asyncValidate?: (value: V, signal: AbortSignal, values: All) => Promise<string | null | undefined>;
  debounceMs?: number;
  validationMode?: FormValidationMode;
}

export interface FormFieldState<V = any> {
  value: V; errorMessage: string; error: boolean; validating: boolean; touched: boolean; dirty: boolean;
}

export interface FormControllerOptions<T extends Record<string, any>> {
  initialValues: T;
  rules?: { [K in FieldPath<T>]?: FormFieldRule<FieldValue<T, K>, T> };
  validate?: FormValidator<T> | readonly FormValidator<T>[];
  validateDebounceMs?: number;
  validationMode?: FormValidationMode;
}

const UNSAFE_FIELD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const isSafeSeg = (seg: string): boolean => seg.length > 0 && !UNSAFE_FIELD_KEYS.has(seg);
const isSafePath = (path: string): boolean =>
  typeof path === 'string' && path.length > 0 && path.split('.').every(isSafeSeg);

function isPlainObject(val: unknown): val is Record<string, any> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function findArrayIndex(arr: readonly unknown[], seg: string): number {
  if (/^\d+$/.test(seg)) return Number(seg);
  return arr.findIndex((item) => item && typeof item === 'object' && String((item as Record<string, any>).id) === seg);
}

function getByPath(obj: unknown, path: string): any {
  if (!isSafePath(path) || !obj || typeof obj !== 'object') return undefined;
  let cur: any = obj;
  for (const seg of path.split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    if (Array.isArray(cur)) {
      const idx = findArrayIndex(cur, seg);
      cur = idx >= 0 ? cur[idx] : undefined;
    } else {
      cur = Object.prototype.hasOwnProperty.call(cur, seg) ? cur[seg] : undefined;
    }
  }
  return cur;
}

function setByPath<T>(obj: T, path: string, value: unknown): T {
  if (!isSafePath(path)) return obj;
  const segs = path.split('.');
  const write = (cur: any, idx: number): any => {
    const seg = segs[idx]!;
    if (Array.isArray(cur)) {
      const next = cur.slice();
      const targetIdx = findArrayIndex(next, seg);
      if (targetIdx < 0) return next;
      next[targetIdx] = idx === segs.length - 1 ? value : write(next[targetIdx] ?? {}, idx + 1);
      return next;
    }
    const base = isPlainObject(cur) ? { ...cur } : {};
    base[seg] = idx === segs.length - 1 ? value : write(base[seg], idx + 1);
    return base;
  };
  return write(obj, 0) as T;
}

function cloneSafeContainer<S>(src: S): S {
  if (Array.isArray(src)) return src.map((item) => (isPlainObject(item) || Array.isArray(item) ? cloneSafeContainer(item) : item)) as unknown as S;
  if (!isPlainObject(src)) return src;
  const dst: Record<string, any> = {};
  for (const k of Object.keys(src)) if (isSafeSeg(k)) dst[k] = cloneSafeContainer(src[k]);
  return dst as S;
}

function collectLeafPaths(obj: unknown, prefix = '', out: string[] = []): string[] {
  if (!isPlainObject(obj)) return out;
  for (const k of Object.keys(obj)) {
    if (!isSafeSeg(k)) continue;
    const p = prefix ? `${prefix}.${k}` : k;
    const val = obj[k];
    if (isPlainObject(val) && Object.keys(val).length > 0) collectLeafPaths(val, p, out);
    else out.push(p);
  }
  return out;
}

function runSyncRule<V, All>(val: V, allValues: All, rule?: FormFieldRule<V, All>): string {
  if (!rule) return '';
  const isEmpty = typeof val === 'boolean' ? !val : String(val ?? '').trim() === '';
  if (rule.required && isEmpty) return typeof rule.required === 'string' ? rule.required : 'This field is required.';
  const str = typeof val === 'boolean' ? '' : String(val ?? '');
  if (str !== '' && rule.minLength !== undefined) {
    const min = typeof rule.minLength === 'number' ? rule.minLength : rule.minLength.value;
    if (str.length < min) return typeof rule.minLength === 'number' ? `Minimum ${min} characters required.` : rule.minLength.message;
  }
  if (str !== '' && rule.maxLength !== undefined) {
    const max = typeof rule.maxLength === 'number' ? rule.maxLength : rule.maxLength.value;
    if (str.length > max) return typeof rule.maxLength === 'number' ? `Maximum ${max} characters allowed.` : rule.maxLength.message;
  }
  if (str !== '' && rule.pattern !== undefined) {
    const regex = rule.pattern instanceof RegExp ? rule.pattern : rule.pattern.value;
    if (!regex.test(str)) return rule.pattern instanceof RegExp ? 'Invalid format.' : rule.pattern.message;
  }
  return (rule.validate && rule.validate(val, allValues)) || '';
}

export function fromRules<T extends Record<string, any>>(
  rules: { [K in FieldPath<T>]?: FormFieldRule<FieldValue<T, K>, T> }
): FormValidator<T> {
  return (values, ctx) => {
    const errors: Record<string, string> = {};
    const pathSet = ctx.paths ? new Set<string>(ctx.paths) : null;
    for (const k of Object.keys(rules)) {
      if (!isSafePath(k) || (pathSet && !pathSet.has(k))) continue;
      const err = runSyncRule(getByPath(values, k), values, (rules as Record<string, FormFieldRule<any, T>>)[k]);
      if (err) errors[k] = err;
    }
    return errors as FormErrors<T>;
  };
}

function scheduleAsyncRule<T>(
  st: FormFieldState, rule: FormFieldRule<any, T>, allValues: () => T, delay: number,
  isCurrent: () => boolean, signal: AbortSignal, onTimer: (t: ReturnType<typeof setTimeout>) => void, notify: () => void
): Promise<string> {
  return new Promise<string>((resolve) => {
    const exec = async () => {
      try {
        const asyncErr = (await rule.asyncValidate!(st.value, signal, allValues())) || '';
        if (!isCurrent() || signal.aborted) return resolve('');
        Object.assign(st, { validating: false, errorMessage: asyncErr, error: Boolean(asyncErr) });
        notify(); resolve(asyncErr);
      } catch (err: any) {
        if (!isCurrent() || signal.aborted || err?.name === 'AbortError') return resolve('');
        Object.assign(st, { validating: false, errorMessage: err?.message || 'Validation failed.', error: true });
        notify(); resolve(st.errorMessage);
      }
    };
    if (delay <= 0) void exec(); else onTimer(setTimeout(() => void exec(), delay));
  });
}

export function createFormController<T extends Record<string, any>>(options: FormControllerOptions<T>) {
  let baseValues: T = cloneSafeContainer(options.initialValues);
  const rules: Record<string, FormFieldRule<any, T> | undefined> = Object.create(null);
  if (options.rules) {
    for (const k of Object.keys(options.rules)) if (isSafePath(k)) rules[k] = (options.rules as Record<string, any>)[k];
  }
  const validators: FormValidator<T>[] = options.validate
    ? (Array.isArray(options.validate) ? [...options.validate] : [options.validate])
    : [];
  const fields: Record<string, FormFieldState> = Object.create(null);
  const fieldListeners: Record<string, Set<(s: FormFieldState) => void>> = Object.create(null);
  const formListeners = new Set<() => void>();
  const timers: Record<string, ReturnType<typeof setTimeout> | undefined> = Object.create(null);
  const aborters: Record<string, AbortController | undefined> = Object.create(null);
  const seqs: Record<string, number> = Object.create(null);
  let formTimer: ReturnType<typeof setTimeout> | undefined;
  let formAborter: AbortController | undefined;
  let formSeq = 0;
  let submitting = false;
  let formError = '';

  const ensureField = (name: string): FormFieldState => {
    if (!isSafePath(name)) return { value: '' as any, errorMessage: '', error: false, validating: false, touched: false, dirty: false };
    if (!fields[name]) {
      const initial = getByPath(baseValues, name);
      fields[name] = { value: initial !== undefined ? initial : '', errorMessage: '', error: false, validating: false, touched: false, dirty: false };
    }
    return fields[name]!;
  };
  for (const k of new Set([...collectLeafPaths(baseValues), ...Object.keys(rules)])) ensureField(k);

  const cancelAsync = (name: string) => {
    if (!isSafePath(name)) return;
    if (timers[name]) { clearTimeout(timers[name]); delete timers[name]; }
    if (aborters[name]) { aborters[name]!.abort(); delete aborters[name]; }
  };
  const cancelFormAsync = () => {
    if (formTimer) { clearTimeout(formTimer); formTimer = undefined; }
    if (formAborter) { formAborter.abort(); formAborter = undefined; }
  };
  let cachedSnapshot: { values: T; formState: FormStateSnapshot } | null = null;
  const notifyForm = () => { cachedSnapshot = null; formListeners.forEach((fn) => fn()); };
  const notifyField = (name: string) => {
    if (!isSafePath(name)) return;
    const snap = { ...ensureField(name) };
    fieldListeners[name]?.forEach((fn) => fn(snap)); notifyForm();
  };
  const getValues = (): T => {
    let out = cloneSafeContainer(baseValues);
    const orderedKeys = Object.keys(fields).filter(isSafePath).sort((a, b) => a.split('.').length - b.split('.').length);
    for (const k of orderedKeys) out = setByPath(out, k, fields[k]!.value);
    return out;
  };
  const getFormState = (): FormStateSnapshot => ({
    submitting,
    formError,
    dirty: Object.keys(fields).some((k) => fields[k]!.dirty),
  });
  const getSnapshot = (): { values: T; formState: FormStateSnapshot } =>
    (cachedSnapshot ??= Object.freeze({ values: getValues(), formState: getFormState() }));
  const getMode = (name: string): FormValidationMode =>
    (isSafePath(name) ? rules[name]?.validationMode : undefined) ?? options.validationMode ?? 'onTouched';

  const runFieldRule = (name: string, trigger: 'change' | 'blur' | 'submit' = 'blur'): Promise<string> => {
    if (!isSafePath(name)) return Promise.resolve('');
    const st = ensureField(name), rule = rules[name], syncErr = runSyncRule(st.value, getValues(), rule);
    cancelAsync(name);
    const seq = (seqs[name] = (seqs[name] || 0) + 1);
    const isEmpty = typeof st.value === 'boolean' ? !st.value : String(st.value ?? '').trim() === '';
    if (syncErr || !rule?.asyncValidate || isEmpty) {
      const changed = st.errorMessage !== syncErr || st.error !== Boolean(syncErr) || st.validating;
      Object.assign(st, { errorMessage: syncErr, error: Boolean(syncErr), validating: false });
      if (changed) notifyField(name);
      return Promise.resolve(syncErr);
    }
    const ctrl = (aborters[name] = new AbortController());
    if (!st.validating || st.errorMessage !== '') {
      Object.assign(st, { validating: true, errorMessage: '', error: false }); notifyField(name);
    }
    const delay = trigger === 'submit' ? 0 : (rule.debounceMs ?? 300);
    return scheduleAsyncRule(st, rule, getValues, delay, () => seqs[name] === seq, ctrl.signal, (t) => { timers[name] = t; }, () => notifyField(name));
  };

  const runValidators = (paths?: readonly string[], delay = 0): Promise<Record<string, string>> => {
    if (validators.length === 0) return Promise.resolve({});
    cancelFormAsync();
    const seq = ++formSeq;
    const ctrl = (formAborter = new AbortController());
    const exec = async (): Promise<Record<string, string>> => {
      const merged: Record<string, string> = {};
      const vals = getValues();
      const ctx = { signal: ctrl.signal, paths: paths as readonly FieldPath<T>[] | undefined };
      try {
        const runFrom = async (index: number): Promise<boolean> => {
          if (index >= validators.length) return true;
          const res = await validators[index]!(vals, ctx);
          if (formSeq !== seq || ctrl.signal.aborted) return false;
          if (res && typeof res === 'object') {
            for (const [k, msg] of Object.entries(res)) {
              if ((k === '' || isSafePath(k)) && typeof msg === 'string' && msg && !merged[k]) merged[k] = msg;
            }
          }
          return runFrom(index + 1);
        };
        if (!(await runFrom(0))) return {};
      } catch (err: any) {
        if (formSeq !== seq || ctrl.signal.aborted || err?.name === 'AbortError') return {};
        merged[''] = err?.message || 'Validation failed.';
      }
      return merged;
    };
    if (delay <= 0) return exec();
    return new Promise((resolve) => { formTimer = setTimeout(() => { void exec().then(resolve); }, delay); });
  };

  const applyValidatorSnapshot = (vErrors: Record<string, string>, activePath: string) => {
    const touchedOrActive = new Set<string>([activePath]);
    for (const k of Object.keys(fields)) if (fields[k]!.touched || fields[k]!.error) touchedOrActive.add(k);
    for (const k of touchedOrActive) {
      if (!isSafePath(k)) continue;
      const st = ensureField(k);
      const ruleErr = rules[k] ? runSyncRule(st.value, getValues(), rules[k]) : '';
      if (ruleErr || st.validating) continue;
      const nextErr = vErrors[k] || '';
      if (st.errorMessage !== nextErr || st.error !== Boolean(nextErr)) {
        Object.assign(st, { errorMessage: nextErr, error: Boolean(nextErr) }); notifyField(k);
      }
    }
    const nextFormErr = vErrors[''] || '';
    if (formError !== nextFormErr) { formError = nextFormErr; notifyForm(); }
  };

  const validate = async (
    filter?: FormValidateFilter<T>,
    opts?: { touch?: boolean }
  ): Promise<FormValidateResult<T>> => {
    const touch = opts?.touch !== false;
    const explicitPaths: string[] | undefined =
      typeof filter === 'string' ? (isSafePath(filter) ? [filter] : [])
        : Array.isArray(filter) ? filter.filter((p): p is string => isSafePath(p))
          : undefined;
    const matchPath = (p: string): boolean => {
      if (filter === undefined) return true;
      if (explicitPaths) return explicitPaths.includes(p);
      return typeof filter === 'function' ? Boolean(filter(p)) : false;
    };
    const knownKeys = Array.from(new Set([...Object.keys(fields), ...Object.keys(rules), ...(explicitPaths || [])]))
      .filter((k) => isSafePath(k) && matchPath(k));
    if (touch) knownKeys.forEach((k) => { ensureField(k).touched = true; });

    const [ruleEntries, vErrors] = await Promise.all([
      Promise.all(knownKeys.map(async (k) => [k, await runFieldRule(k, 'submit')] as const)),
      runValidators(explicitPaths, 0),
    ]);
    const finalErrors: Record<string, string> = {};
    for (const [k, err] of ruleEntries) if (err) finalErrors[k] = err;
    for (const [k, err] of Object.entries(vErrors)) {
      if (k === '') {
        if (filter === undefined || matchPath('')) finalErrors[''] = err;
      } else if (isSafePath(k) && matchPath(k) && !finalErrors[k]) {
        finalErrors[k] = err;
      }
    }
    const affected = new Set([...knownKeys, ...Object.keys(finalErrors).filter(isSafePath)]);
    for (const k of affected) {
      const st = ensureField(k);
      const nextErr = finalErrors[k] || '';
      if (st.errorMessage !== nextErr || st.error !== Boolean(nextErr)) {
        Object.assign(st, { errorMessage: nextErr, error: Boolean(nextErr) }); notifyField(k);
      }
    }
    if (filter === undefined || matchPath('')) {
      const nextFormErr = finalErrors[''] || '';
      if (formError !== nextFormErr) { formError = nextFormErr; notifyForm(); }
    }
    return { valid: Object.keys(finalErrors).length === 0, errors: finalErrors as FormErrors<T> };
  };

  const pruneRemovedChildren = (parentPath: string, nextVal: unknown) => {
    const prefix = `${parentPath}.`;
    for (const k of Object.keys(fields)) {
      if (!k.startsWith(prefix)) continue;
      const subPath = k.slice(prefix.length);
      if (getByPath(nextVal, subPath) === undefined) {
        cancelAsync(k); delete fields[k];
      }
    }
  };

  const setValue = <P extends FieldPath<T>>(name: P, value: FieldValue<T, P>, opts?: { shouldValidate?: boolean }) => {
    if (!isSafePath(name)) return;
    const st = ensureField(name);
    if (st.value === value && !opts?.shouldValidate) return;
    if (Array.isArray(value) || isPlainObject(value)) pruneRemovedChildren(name, value);
    const initial = getByPath(baseValues, name);
    Object.assign(st, { value, dirty: value !== (initial !== undefined ? initial : '') });
    notifyField(name);
    const mode = getMode(name);
    const shouldRun = Boolean(opts?.shouldValidate || st.error || mode === 'onChange' || (mode === 'onTouched' && st.touched && rules[name]?.asyncValidate));
    if (shouldRun) {
      void runFieldRule(name, 'change');
      if (validators.length > 0) void runValidators(undefined, options.validateDebounceMs ?? 0).then((errs) => applyValidatorSnapshot(errs, name));
    } else if (validators.length > 0) {
      const hasTouchedOthers = Object.keys(fields).some((k) => k !== name && (fields[k]!.touched || fields[k]!.error));
      if (hasTouchedOthers) void runValidators(undefined, options.validateDebounceMs ?? 0).then((errs) => applyValidatorSnapshot(errs, name));
    }
  };

  const handleBlur = (name: FieldPath<T>) => {
    if (!isSafePath(name)) return;
    ensureField(name).touched = true;
    if (getMode(name) !== 'onSubmit') {
      void runFieldRule(name, 'blur');
      if (validators.length > 0) void runValidators(undefined, 0).then((errs) => applyValidatorSnapshot(errs, name));
    }
  };

  const getRuleProps = (rule?: FormFieldRule<any, T>) => {
    const out: { required?: boolean; maxLength?: number } = {};
    if (rule?.required) out.required = true;
    if (rule?.maxLength !== undefined) {
      out.maxLength = typeof rule.maxLength === 'number' ? rule.maxLength : rule.maxLength.value;
    }
    return out;
  };

  function bindField<P extends FieldPath<T>>(name: P): FormFieldBinding<FieldValue<T, P>>;
  function bindField<P extends FieldPath<T>>(name: P, opts: { type: 'checkbox' }): FormCheckboxBinding;
  function bindField<P extends FieldPath<T>>(name: P, opts: { type: 'radio'; value: FieldValue<T, P> }): FormRadioBinding;
  function bindField<P extends FieldPath<T>>(
    name: P,
    opts?: FormBindFieldOptions<FieldValue<T, P>>
  ): FormFieldBinding<FieldValue<T, P>> | FormCheckboxBinding | FormRadioBinding {
    const st = ensureField(name);
    const shouldValidateToggle = getMode(name) === 'onTouched' || getMode(name) === 'onChange';
    if (opts?.type === 'checkbox') {
      return {
        name, checked: Boolean(st.value), errorMessage: st.errorMessage, error: st.error,
        ...(rules[name]?.required ? { required: true } : {}),
        onCheckedChange: (checked: boolean) => setValue(name, checked as FieldValue<T, P>, shouldValidateToggle ? { shouldValidate: true } : undefined),
        onBlur: () => handleBlur(name),
      };
    }
    if (opts?.type === 'radio') {
      const optionValue = opts.value;
      return {
        name, value: String(optionValue), checked: st.value === optionValue, errorMessage: st.errorMessage, error: st.error,
        ...(rules[name]?.required ? { required: true } : {}),
        onValueChange: () => setValue(name, optionValue, shouldValidateToggle ? { shouldValidate: true } : undefined),
        onChange: () => setValue(name, optionValue, shouldValidateToggle ? { shouldValidate: true } : undefined),
        onBlur: () => handleBlur(name),
      };
    }
    return {
      name, value: st.value, errorMessage: st.errorMessage, error: st.error, validating: st.validating,
      ...getRuleProps(rules[name]),
      onValueChange: (val: FieldValue<T, P>) => setValue(name, val),
      onBlur: () => handleBlur(name),
    };
  }

  const setErrors = (errors: FormErrors<T>, opts?: { merge?: boolean }) => {
    const merge = Boolean(opts?.merge);
    if (!merge) {
      cancelFormAsync();
      for (const k of Object.keys(fields)) {
        cancelAsync(k);
        const st = fields[k]!;
        const nextMsg = typeof (errors as Record<string, any>)[k] === 'string' ? (errors as Record<string, string>)[k]! : '';
        if (st.errorMessage !== nextMsg || st.error !== Boolean(nextMsg) || st.validating) {
          Object.assign(st, { errorMessage: nextMsg, error: Boolean(nextMsg), validating: false });
          notifyField(k);
        }
      }
      const nextFormErr = typeof (errors as Record<string, any>)[''] === 'string' ? (errors as Record<string, string>)['']! : '';
      if (formError !== nextFormErr) { formError = nextFormErr; notifyForm(); }
    }
    for (const [k, msg] of Object.entries(errors || {})) {
      if (k === '') {
        const nextFormErr = typeof msg === 'string' ? msg : '';
        if (formError !== nextFormErr) { formError = nextFormErr; notifyForm(); }
        continue;
      }
      if (!isSafePath(k)) continue;
      cancelAsync(k);
      const st = ensureField(k);
      const nextMsg = typeof msg === 'string' ? msg : '';
      if (st.errorMessage !== nextMsg || st.error !== Boolean(nextMsg) || st.validating) {
        Object.assign(st, { errorMessage: nextMsg, error: Boolean(nextMsg), validating: false });
        notifyField(k);
      }
    }
  };

  return {
    getFieldState: <P extends FieldPath<T>>(name: P): FormFieldState<FieldValue<T, P>> => ({ ...ensureField(name) }),
    getFormState,
    getSnapshot,
    getValues,
    setValue,
    handleBlur,
    validate,
    setErrors,
    bindField,
    subscribeField: <P extends FieldPath<T>>(name: P, listener: (state: FormFieldState<FieldValue<T, P>>) => void) => {
      if (!isSafePath(name)) return () => {};
      ensureField(name); (fieldListeners[name] ||= new Set()).add(listener);
      return () => { fieldListeners[name]?.delete(listener); };
    },
    subscribe: (listener: () => void) => { formListeners.add(listener); return () => { formListeners.delete(listener); }; },
    handleSubmit: async (onValid: (values: T) => void | Promise<void>, onInvalid?: (errors: FormErrors<T>) => void) => {
      if (submitting) return false;
      const { valid, errors } = await validate(undefined, { touch: true });
      if (!valid) { onInvalid?.(errors); return false; }
      submitting = true; notifyForm();
      try {
        await onValid(getValues());
        return true;
      } finally {
        submitting = false; notifyForm();
      }
    },
    reset: (nextInitialValues?: T) => {
      cancelFormAsync(); formSeq += 1; formError = '';
      if (nextInitialValues) baseValues = cloneSafeContainer(nextInitialValues);
      const allKeys = new Set([...Object.keys(fields), ...collectLeafPaths(baseValues), ...Object.keys(rules)]);
      for (const k of allKeys) {
        if (!isSafePath(k)) continue;
        cancelAsync(k); seqs[k] = (seqs[k] || 0) + 1;
        const initial = getByPath(baseValues, k);
        fields[k] = { value: initial !== undefined ? initial : '', errorMessage: '', error: false, validating: false, touched: false, dirty: false };
        notifyField(k);
      }
      notifyForm();
    },
    dispose: () => {
      cancelFormAsync();
      for (const k of Object.keys(fields)) cancelAsync(k);
      formListeners.clear();
      for (const k of Object.keys(fieldListeners)) fieldListeners[k]?.clear();
    },
  };
}

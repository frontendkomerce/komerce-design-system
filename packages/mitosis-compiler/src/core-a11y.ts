import clsx, { type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const twMerge = /* @__PURE__ */ extendTailwindMerge({
  experimentalParseClassName: ({ className, parseClassName }) =>
    parseClassName(className.startsWith('kd:') ? className.slice(3) : className),
  extend: {
    classGroups: {
      rounded: [{ 'rounded-kd': ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function cva<T>(key: string | undefined, map: Record<string, T>, fallback: string): T {
  return (key && key in map ? map[key] : map[fallback])!;
}

export function resolveId(id: string | undefined, fallback: string): string {
  return id && id.trim() !== '' ? id.trim() : fallback;
}

export function resolveControllable<T>(
  controlled: T | undefined,
  internal: T | undefined,
  fallback: T
): T {
  if (controlled !== undefined) return controlled;
  if (internal !== undefined) return internal;
  return fallback;
}

export function clampPercent(val: number | undefined, min = 0, max = 100): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  const span = max - min;
  if (span <= 0) return 0;
  const pct = ((num - min) / span) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}

export function getNextRovingIndex(
  key: string,
  currentIndex: number,
  totalItems: number
): number {
  if (totalItems <= 0) return -1;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (currentIndex + 1) % totalItems;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (currentIndex - 1 + totalItems) % totalItems;
    case 'Home':
      return 0;
    case 'End':
      return totalItems - 1;
    default:
      return -1;
  }
}

export function focusElementSafely(el: unknown): void {
  if (el && typeof (el as { focus?: () => void }).focus === 'function') {
    (el as { focus: () => void }).focus();
  }
}

export function focusSiblingInput(event: unknown, offset: number): void {
  const target = (event as { currentTarget?: unknown; target?: unknown })?.currentTarget ??
    (event as { target?: unknown })?.target;
  const parent = (target as { parentElement?: { querySelectorAll?: (s: string) => unknown[] } })
    ?.parentElement;
  if (!parent || typeof parent.querySelectorAll !== 'function') return;
  const inputs = Array.from(parent.querySelectorAll('input'));
  const idx = inputs.indexOf(target);
  if (idx >= 0 && inputs[idx + offset]) {
    focusElementSafely(inputs[idx + offset]);
  }
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface A11yElement {
  focus?: () => void;
  contains?: (node: any) => boolean;
  closest?: (selector: string) => A11yElement | null;
  parentElement?: A11yElement | null;
  querySelector?: (selector: string) => A11yElement | null;
  querySelectorAll?: (selector: string) => ArrayLike<A11yElement>;
  addEventListener?: (type: string, listener: (event: any) => void, capture?: boolean) => void;
  removeEventListener?: (type: string, listener: (event: any) => void, capture?: boolean) => void;
  hasAttribute?: (name: string) => boolean;
  getAttribute?: (name: string) => string | null;
  textContent?: string | null;
}

export interface A11yKeyboardEvent {
  key: string;
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  target?: unknown;
  preventDefault?: () => void;
}

interface A11yDocument {
  activeElement?: A11yElement | null;
  addEventListener?: (type: string, listener: (event: any) => void, capture?: boolean) => void;
  removeEventListener?: (type: string, listener: (event: any) => void, capture?: boolean) => void;
}

function getDoc(): A11yDocument | undefined {
  return (globalThis as { document?: A11yDocument }).document;
}

/** The document that owns `node` (an iframe's own document), falling back to the global one. */
function docOf(node: unknown): A11yDocument | undefined {
  return (node as { ownerDocument?: A11yDocument } | null | undefined)?.ownerDocument ?? getDoc();
}

function getFocusableElements(container: A11yElement): A11yElement[] {
  if (typeof container.querySelectorAll !== 'function') return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute?.('disabled') && el.getAttribute?.('aria-hidden') !== 'true'
  );
}

/**
 * Traps Tab/Shift+Tab focus within `container` and restores focus to the
 * previously active element when the returned cleanup function is called.
 */
export function createFocusTrap(container: A11yElement | null | undefined): () => void {
  const doc = docOf(container);
  if (!container || !doc) return () => {};
  const previouslyFocused = doc.activeElement ?? null;
  const initialFocusable = getFocusableElements(container);
  const explicitTarget = container.querySelector?.('[data-dialog-initial-focus]:not([disabled])') ?? null;
  const safeAlertTarget =
    container.getAttribute?.('role') === 'alertdialog'
      ? container.querySelector?.('[data-dialog-cancel]:not([disabled])') ?? null
      : null;
  const preferredInitial = explicitTarget ?? safeAlertTarget ?? initialFocusable[0] ?? null;
  if (preferredInitial) {
    if (!container.contains?.(doc.activeElement)) {
      focusElementSafely(preferredInitial);
    }
  } else {
    focusElementSafely(container);
  }

  const onKeyDown = (event: A11yKeyboardEvent) => {
    if (event.key !== 'Tab') return;
    const focusable = getFocusableElements(container);
    if (focusable.length === 0) {
      event.preventDefault?.();
      focusElementSafely(container);
      return;
    }
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    const active = doc.activeElement ?? null;
    if (event.shiftKey) {
      if (active === first || !container.contains?.(active)) {
        event.preventDefault?.();
        focusElementSafely(last);
      }
    } else if (active === last || !container.contains?.(active)) {
      event.preventDefault?.();
      focusElementSafely(first);
    }
  };

  container.addEventListener?.('keydown', onKeyDown);
  return () => {
    container.removeEventListener?.('keydown', onKeyDown);
    if ((previouslyFocused as { isConnected?: boolean } | null)?.isConnected !== false) {
      focusElementSafely(previouslyFocused);
    }
  };
}

/**
 * Registers a document-level mousedown listener that invokes `onOutsideClick`
 * when a pointer interaction occurs outside `element`.
 */
export function registerClickOutside(
  element: A11yElement | null | undefined,
  onOutsideClick: () => void
): () => void {
  const doc = docOf(element);
  if (!element || !doc?.addEventListener) return () => {};
  const handleMouseDown = (event: { target?: unknown }) => {
    const target = event?.target ?? null;
    if (!target || !element.contains?.(target)) {
      onOutsideClick();
    }
  };
  doc.addEventListener('mousedown', handleMouseDown, true);
  return () => {
    doc.removeEventListener?.('mousedown', handleMouseDown, true);
  };
}

const TYPEAHEAD_RESET_MS = 500;

interface TypeaheadState {
  buffer: string;
  lastTime: number;
  timer: ReturnType<typeof setTimeout> | null;
}

const typeaheadStates = new WeakMap<A11yElement, TypeaheadState>();

function getOptionLabel(el: A11yElement): string {
  const node = el as { textContent?: string | null };
  return String(node.textContent || el.getAttribute?.('aria-label') || '').trim();
}

/**
 * Pure WAI-ARIA combobox typeahead matcher: finds the next option index after
 * `fromIndex` (with wrap-around) whose label starts with `query`
 * (case-insensitive). Repeated identical letters (e.g. `"cc"`) cycle through
 * options starting with that letter.
 */
export function findTypeaheadMatch(
  labels: readonly string[],
  query: string,
  fromIndex = -1
): number {
  if (!Array.isArray(labels) || labels.length === 0) return -1;
  const rawQuery = typeof query === 'string' ? query.trim().toLowerCase() : '';
  if (!rawQuery) return -1;
  const normalized = labels.map((l) => String(l ?? '').trim().toLowerCase());
  const len = normalized.length;
  const start = fromIndex >= 0 && fromIndex < len ? (fromIndex + 1) % len : 0;

  for (let i = 0; i < len; i++) {
    const idx = (start + i) % len;
    if (normalized[idx]!.startsWith(rawQuery)) return idx;
  }

  const firstChar = rawQuery[0]!;
  if (rawQuery.length > 1 && rawQuery.split('').every((ch) => ch === firstChar)) {
    for (let i = 0; i < len; i++) {
      const idx = (start + i) % len;
      if (normalized[idx]!.startsWith(firstChar)) return idx;
    }
  }

  return -1;
}

/**
 * Handles ArrowUp/ArrowDown/Home/End/Escape and 500 ms prefix typeahead
 * keyboard navigation for dropdown triggers and `[role="listbox"]` options.
 */
/**
 * Listbox click → the dropdown's `onSelect` with the clicked option's `data-value`, so a dropdown
 * whose `open` is not controlled still closes and stores the value when an option is picked.
 */
/** ARIA state for Vue 2 templates: `false` stays the string "false" (Vue 2 drops false-bound attributes). */
export function ariaState<T>(value: T): T | 'false' {
  return (value as unknown) === false ? 'false' : value;
}

function findTriggerInContainer(container: A11yElement | null | undefined): A11yElement | null {
  if (!container || typeof container.querySelector !== 'function') return null;
  const anchor =
    container.querySelector('[data-floating-anchor]') ??
    container.querySelector('[aria-haspopup="listbox"]') ??
    container.querySelector('[aria-haspopup="dialog"]') ??
    container.querySelector('[role="combobox"]');
  if (!anchor) return null;
  if (typeof anchor.querySelector === 'function') {
    const inner =
      anchor.querySelector('input:not([disabled])') ??
      anchor.querySelector('button:not([disabled])') ??
      anchor.querySelector('input') ??
      anchor.querySelector('button');
    if (inner) return inner;
  }
  return anchor;
}

export function findOverlayTrigger(source: unknown): A11yElement | null {
  let cur = source as (A11yElement & { parentElement?: unknown; parent?: unknown; closest?: (s: string) => A11yElement | null }) | null | undefined;
  for (let depth = 0; cur && depth < 10; depth++) {
    const found = findTriggerInContainer(cur);
    if (found) return found;
    cur = ((cur.parentElement ?? cur.parent) as typeof cur) ?? null;
  }
  const byClosest = (source as { closest?: (s: string) => A11yElement | null } | null | undefined)?.closest?.(
    '[data-floating-root], .kd\\:relative, .relative'
  );
  return findTriggerInContainer(byClosest);
}

export function focusOverlayTrigger(source: unknown): void {
  focusElementSafely(findOverlayTrigger(source));
}

export function handleOverlayEscape(
  event: { key?: string; preventDefault?: () => void; currentTarget?: unknown; target?: unknown } | null | undefined,
  isOpen: boolean,
  onOpenChange?: ((open: boolean) => void) | { emit?: (open: boolean) => void }
): void {
  if (event?.key !== 'Escape' || !isOpen) return;
  event.preventDefault?.();
  if (typeof onOpenChange === 'function') onOpenChange(false);
  else if (onOpenChange && typeof onOpenChange.emit === 'function') onOpenChange.emit(false);
  focusOverlayTrigger(event.currentTarget ?? event.target);
}

export function handleListboxClick(
  event: { target?: unknown; currentTarget?: unknown },
  onSelect?: ((value: string) => void) | { emit?: (value: string) => void }
): void {
  const target = event?.target as { closest?: (selector: string) => A11yElement | null } | undefined;
  const option = target?.closest?.('[role="option"]');
  if (!option || option.getAttribute?.('aria-disabled') === 'true' || (option as { disabled?: boolean }).disabled) return;
  const value = option.getAttribute?.('data-value') ?? '';
  if (typeof onSelect === 'function') onSelect(value);
  else if (onSelect && typeof onSelect.emit === 'function') onSelect.emit(value);
  focusOverlayTrigger(event?.currentTarget ?? option);
}

function invokeBoolCallback(
  cb: ((value: boolean) => void) | { emit?: (value: boolean) => void } | undefined,
  value: boolean
): void {
  if (typeof cb === 'function') cb(value);
  else if (cb && typeof cb.emit === 'function') cb.emit(value);
}

export function handleDropdownKeyDown(
  event: A11yKeyboardEvent,
  container: A11yElement | null | undefined,
  isOpen: boolean,
  onOpenChange?: ((open: boolean) => void) | { emit?: (open: boolean) => void }
): void {
  if (!container) return;
  const key = event.key;
  if (key === 'Escape' && isOpen) {
    event.preventDefault?.();
    invokeBoolCallback(onOpenChange, false);
    focusOverlayTrigger(container);
    return;
  }
  if (isOpen && (key === 'Enter' || (key === ' ' && !(typeaheadStates.get(container)?.buffer.length)))) {
    const doc = docOf(container);
    const rawActive = (event.target as (A11yElement & { closest?: (s: string) => A11yElement | null }) | null | undefined) ?? doc?.activeElement ?? null;
    const option = (rawActive?.closest?.('[role="option"]') ?? (rawActive?.getAttribute?.('role') === 'option' ? rawActive : null)) as
      | (A11yElement & { click?: () => void; disabled?: boolean })
      | null;
    const listbox = container.querySelector?.('[role="listbox"]');
    if (option && (!listbox?.contains || listbox.contains(option)) && option.getAttribute?.('aria-disabled') !== 'true' && !option.disabled) {
      event.preventDefault?.();
      option.click?.();
      focusOverlayTrigger(container);
      return;
    }
  }
  const isNavKey = key === 'ArrowDown' || key === 'ArrowUp' || key === 'Home' || key === 'End';
  if (!isNavKey) {
    if (
      typeof key === 'string' &&
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const doc = docOf(container);
      const active = (event.target as A11yElement | null | undefined) ?? doc?.activeElement ?? null;
      const isEditableInput =
        (active as { tagName?: string } | null)?.tagName?.toUpperCase() === 'INPUT' ||
        active?.getAttribute?.('aria-autocomplete') === 'list' ||
        active?.getAttribute?.('type') === 'search';
      if (isEditableInput) return;
      if (active && typeof container.contains === 'function' && !container.contains(active)) return;

      const now = Date.now();
      let state = typeaheadStates.get(container);
      if (!state || now - state.lastTime >= TYPEAHEAD_RESET_MS) {
        if (state?.timer) clearTimeout(state.timer);
        state = { buffer: '', lastTime: now, timer: null };
        typeaheadStates.set(container, state);
      }
      if (key === ' ' && state.buffer.length === 0) return;

      if (state.timer) clearTimeout(state.timer);
      state.buffer += key.toLowerCase();
      state.lastTime = now;
      const currentState = state;
      const timer = setTimeout(() => {
        currentState.buffer = '';
        currentState.timer = null;
      }, TYPEAHEAD_RESET_MS);
      (timer as { unref?: () => void })?.unref?.();
      state.timer = timer;

      const listbox = container.querySelector?.('[role="listbox"]');
      if (!listbox || typeof listbox.querySelectorAll !== 'function') return;
      const options = Array.from(
        listbox.querySelectorAll('[role="option"]:not([aria-disabled="true"]), button:not([disabled])')
      ).filter((el) => !(el as { hidden?: boolean; disabled?: boolean }).hidden && !(el as { disabled?: boolean }).disabled && el.getAttribute?.('aria-disabled') !== 'true');
      if (options.length === 0) return;
      const focusedEl = doc?.activeElement ?? active;
      const currentIdx = focusedEl ? options.indexOf(focusedEl) : -1;
      const isRepeatedSameChar =
        state.buffer.length > 1 && state.buffer.split('').every((ch) => ch === currentState.buffer[0]);
      const searchFromIdx =
        state.buffer.length > 1 && !isRepeatedSameChar
          ? (currentIdx >= 0 ? currentIdx - 1 : -1)
          : currentIdx;
      const matchIdx = findTypeaheadMatch(options.map(getOptionLabel), state.buffer, searchFromIdx);
      if (matchIdx >= 0 && options[matchIdx]) {
        event.preventDefault?.();
        if (!isOpen) invokeBoolCallback(onOpenChange, true);
        focusElementSafely(options[matchIdx]);
      }
    }
    return;
  }
  if (!isOpen) {
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault?.();
      invokeBoolCallback(onOpenChange, true);
    }
    return;
  }
  const listbox = container.querySelector?.('[role="listbox"]');
  if (!listbox || typeof listbox.querySelectorAll !== 'function') return;
  const options = Array.from(
    listbox.querySelectorAll('[role="option"]:not([aria-disabled="true"]), button:not([disabled])')
  ).filter((el) => !(el as { hidden?: boolean; disabled?: boolean }).hidden && !(el as { disabled?: boolean }).disabled && el.getAttribute?.('aria-disabled') !== 'true');
  if (options.length === 0) return;
  const doc = docOf(container);
  const active = doc?.activeElement ?? null;
  const currentIdx = active ? options.indexOf(active) : -1;
  const baseIdx = currentIdx >= 0 ? currentIdx : key === 'ArrowUp' || key === 'End' ? 0 : -1;
  const nextIdx = getNextRovingIndex(key, baseIdx, options.length);
  if (nextIdx >= 0 && options[nextIdx]) {
    event.preventDefault?.();
    focusElementSafely(options[nextIdx]);
  }
}

export interface GridDateTarget {
  year: number;
  month: number;
  day: number;
}

function daysInUtcMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Pure WAI-ARIA date-picker grid key mapping:
 * ArrowLeft/Right ±1 day, ArrowUp/Down ±7 days, Home/End start/end of Sunday-first week,
 * PageUp/PageDown ±1 month (clamping day), Shift+PageUp/PageDown ±1 year (clamping day).
 */
export function getGridKeyTarget(
  key: string,
  shiftKey: boolean | undefined,
  current: GridDateTarget
): GridDateTarget | null {
  const cur = current;
  const isShift = shiftKey === true;
  if (!cur || !Number.isFinite(cur.year) || !Number.isFinite(cur.month) || !Number.isFinite(cur.day)) {
    return null;
  }
  const y = Math.trunc(cur.year);
  const m = Math.trunc(cur.month);
  if (y <= 0 || m < 1 || m > 12) return null;
  const maxD = daysInUtcMonth(y, m);
  const d = Math.min(maxD, Math.max(1, Math.trunc(cur.day)));
  const moveDays = (delta: number): GridDateTarget => {
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
  };
  switch (key) {
    case 'ArrowLeft':
      return moveDays(-1);
    case 'ArrowRight':
      return moveDays(1);
    case 'ArrowUp':
      return moveDays(-7);
    case 'ArrowDown':
      return moveDays(7);
    case 'Home': {
      const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      return moveDays(-dow);
    }
    case 'End': {
      const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      return moveDays(6 - dow);
    }
    case 'PageUp': {
      const target = isShift ? { year: y - 1, month: m } : m === 1 ? { year: y - 1, month: 12 } : { year: y, month: m - 1 };
      return { year: target.year, month: target.month, day: Math.min(d, daysInUtcMonth(target.year, target.month)) };
    }
    case 'PageDown': {
      const target = isShift ? { year: y + 1, month: m } : m === 12 ? { year: y + 1, month: 1 } : { year: y, month: m + 1 };
      return { year: target.year, month: target.month, day: Math.min(d, daysInUtcMonth(target.year, target.month)) };
    }
    default:
      return null;
  }
}

export function handleGridKeyDown(
  event: { key?: string; shiftKey?: boolean; preventDefault?: () => void; currentTarget?: unknown; target?: unknown },
  current: { year: number; month: number; day?: number; focusedDay?: number },
  onFocusedDayChange?: ((target: GridDateTarget) => void) | { emit?: (target: GridDateTarget) => void },
  onSelect?: ((target: GridDateTarget) => void) | { emit?: (target: GridDateTarget) => void }
): void {
  if (!event || !event.key || !current) return;
  const grid = event.currentTarget as (A11yElement & { closest?: (s: string) => A11yElement | null; isConnected?: boolean }) | undefined;
  const rawDay = current.day ?? current.focusedDay ?? 0;
  const targetDayAttr = Number((event.target as A11yElement | undefined)?.getAttribute?.('data-day'));
  const day = rawDay > 0 ? rawDay : targetDayAttr > 0 ? targetDayAttr : 1;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault?.();
    const targetEl = event.target as (A11yElement & { disabled?: boolean }) | undefined;
    if (targetEl?.disabled || targetEl?.getAttribute?.('aria-disabled') === 'true') return;
    const sel = { year: current.year, month: current.month, day };
    if (typeof onSelect === 'function') onSelect(sel);
    else if (onSelect && typeof onSelect.emit === 'function') onSelect.emit(sel);
    const dialog = grid?.closest?.('[role="dialog"]') ?? null;
    const isRange = Boolean(dialog?.getAttribute?.('class')?.includes('w-max'));
    const trigger = !isRange ? findOverlayTrigger(dialog ?? grid) : null;
    focusElementSafely(trigger ?? grid?.querySelector?.(`[data-day="${day}"]`));
    return;
  }
  const next = getGridKeyTarget(event.key, event.shiftKey, { year: current.year, month: current.month, day });
  if (!next) return;
  event.preventDefault?.();
  const dialog = grid?.closest?.('[role="dialog"]') ?? null;
  if (typeof onFocusedDayChange === 'function') onFocusedDayChange(next);
  else if (onFocusedDayChange && typeof onFocusedDayChange.emit === 'function') onFocusedDayChange.emit(next);
  const focusCell = () => {
    const scope = grid?.isConnected === false && dialog ? dialog : grid;
    focusElementSafely(scope?.querySelector?.(`[data-day="${next.day}"]`));
  };
  focusCell();
  // Frameworks re-render the new month asynchronously (Angular zoneless after the microtask queue), so retry after render.
  if (typeof queueMicrotask === 'function') queueMicrotask(focusCell);
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(focusCell);
}

/** Measures visible multi-select chips against available trigger width and toggles `+N` overflow badge. */
export function syncDropdownChipOverflow(root: unknown): void {
  const el = root as (A11yElement & { querySelectorAll?: (s: string) => ArrayLike<any> }) | null | undefined;
  if (!el || typeof el.querySelector !== 'function') return;
  const anchor = el.querySelector('[data-floating-anchor]') as (HTMLElement & { querySelector: any; querySelectorAll: any }) | null;
  if (!anchor) return;
  const chipsWrap = anchor.querySelector('[data-kd-chips]') as (HTMLElement & { dataset?: Record<string, string> }) | null;
  const moreWrap = anchor.querySelector('[data-kd-chip-more]') as HTMLElement | null;
  const popupSelected = el.querySelector('[data-kd-popup-selected]') as HTMLElement | null;
  if (!chipsWrap) {
    moreWrap?.classList?.add('kd:hidden');
    popupSelected?.classList?.add('kd:hidden');
    return;
  }
  const chips = Array.from(chipsWrap.querySelectorAll('[data-kd-chip]') as ArrayLike<HTMLElement>);
  const isFixedOrWrapped = chipsWrap.getAttribute('data-wrapped') === 'true' || chipsWrap.getAttribute('data-fixed-limit') === 'true';
  if (isFixedOrWrapped || chips.length === 0) {
    for (const c of chips) c.classList.remove('kd:hidden');
    return;
  }
  for (const c of chips) c.classList.remove('kd:hidden');
  moreWrap?.classList.add('kd:hidden');

  const innerW = anchor.clientWidth || 0;
  if (innerW <= 0) {
    popupSelected?.classList.add('kd:hidden');
    return;
  }
  const style = typeof getComputedStyle === 'function' ? getComputedStyle(anchor) : null;
  const padX = style ? (parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0')) : 24;
  const btn = anchor.querySelector('button[aria-haspopup="listbox"]') as HTMLElement | null;
  const btnLeftW = (btn?.firstElementChild as HTMLElement | null)?.offsetWidth || 0;
  const btnRightW = (btn?.lastElementChild as HTMLElement | null)?.offsetWidth || 16;
  const maxRowW = Math.max(40, innerW - padX - btnLeftW - btnRightW - 18);

  const chipGap = 4;
  const totalW = chips.reduce((sum, c, idx) => sum + (c.offsetWidth || 0) + (idx > 0 ? chipGap : 0), 0);
  if (totalW <= maxRowW) {
    moreWrap?.classList.add('kd:hidden');
    popupSelected?.classList.add('kd:hidden');
    return;
  }

  moreWrap?.classList.remove('kd:hidden');
  const moreW = (moreWrap?.offsetWidth || 28) + 6;
  const budget = Math.max(40, maxRowW - moreW);
  let used = 0;
  const hiddenLabels: string[] = [];
  for (let i = 0; i < chips.length; i++) {
    const chip = chips[i]!;
    const w = (chip.offsetWidth || 0) + (i > 0 ? chipGap : 0);
    if (i === 0 || (hiddenLabels.length === 0 && used + w <= budget)) {
      used += w;
    } else {
      chip.classList.add('kd:hidden');
      const lbl = chip.getAttribute('data-chip-label') || '';
      if (lbl) hiddenLabels.push(lbl);
    }
  }

  const hiddenCount = hiddenLabels.length;
  if (hiddenCount > 0 && moreWrap) {
    const joined = hiddenLabels.join(', ');
    const moreBtn = moreWrap.querySelector('button');
    const tip = moreWrap.querySelector('[role="tooltip"]');
    if (moreBtn) {
      moreBtn.textContent = '+' + hiddenCount;
      moreBtn.setAttribute('title', joined);
      moreBtn.setAttribute('aria-label', `${hiddenCount} more selected: ${joined}`);
    }
    if (tip) tip.textContent = joined;
    popupSelected?.classList.remove('kd:hidden');
  } else {
    moreWrap?.classList.add('kd:hidden');
    popupSelected?.classList.add('kd:hidden');
  }
}

/** Observes trigger width & chip DOM mutations to keep multi-select chip overflow in sync. */
export function observeDropdownChipOverflow(root: unknown): () => void {
  if (!root || typeof window === 'undefined') return () => {};
  const el = root as A11yElement;
  const anchor = el.querySelector?.('[data-floating-anchor]') as HTMLElement | null | undefined;
  let mo: MutationObserver | null = null;
  const observeMo = () => {
    if (mo && anchor) mo.observe(anchor, { childList: true, subtree: true, characterData: true });
  };
  const run = () => {
    mo?.disconnect();
    try {
      syncDropdownChipOverflow(el);
    } finally {
      observeMo();
    }
  };
  run();
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
  let ro: ResizeObserver | null = null;
  if (anchor && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(run);
    ro.observe(anchor);
  }
  if (anchor && typeof MutationObserver !== 'undefined') {
    mo = new MutationObserver(run);
    observeMo();
  }
  return () => {
    ro?.disconnect();
    mo?.disconnect();
  };
}

export function handleButtonKeyDown(
  event: { key?: string; preventDefault?: () => void },
  onClick?: (() => void) | { emit?: () => void },
  enabled = true
): void {
  if (!enabled || (event.key !== 'Enter' && event.key !== ' ')) return;
  if (event.key === ' ') event.preventDefault?.();
  if (typeof onClick === 'function') onClick();
  else if (onClick && typeof onClick.emit === 'function') onClick.emit();
}

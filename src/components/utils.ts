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
/**
 * Moves focus into `container`, keeps Tab inside it, and on cleanup returns focus to `returnFocus`
 * (default: whatever was focused when the trap started). Pass `returnFocus` when the opener may
 * already have lost focus, e.g. because the rest of the page was made inert first.
 */
export function createFocusTrap(
  container: A11yElement | null | undefined,
  options: { returnFocus?: unknown } = {}
): () => void {
  const doc = docOf(container);
  if (!container || !doc) return () => {};
  const previouslyFocused = 'returnFocus' in options ? options.returnFocus ?? null : doc.activeElement ?? null;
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
    '[data-floating-root], [data-kd]'
  );
  return findTriggerInContainer(byClosest);
}

export function focusOverlayTrigger(source: unknown): void {
  focusElementSafely(findOverlayTrigger(source));
}

export function handleOverlayEscape(
  event: { key?: string; preventDefault?: () => void; currentTarget?: unknown; target?: unknown } | null | undefined,
  isOpen: boolean,
  onOpenChange?: (open: boolean) => void
): void {
  if (event?.key !== 'Escape' || !isOpen) return;
  event.preventDefault?.();
  if (typeof onOpenChange === 'function') onOpenChange(false);
  focusOverlayTrigger(event.currentTarget ?? event.target);
}

export function handleListboxClick(
  event: { target?: unknown; currentTarget?: unknown },
  onSelect?: (value: string) => void
): void {
  const target = event?.target as { closest?: (selector: string) => A11yElement | null } | undefined;
  const option = target?.closest?.('[role="option"]');
  if (!option || option.getAttribute?.('aria-disabled') === 'true' || (option as { disabled?: boolean }).disabled) return;
  const value = option.getAttribute?.('data-value') ?? '';
  if (typeof onSelect === 'function') onSelect(value);
  focusOverlayTrigger(event?.currentTarget ?? option);
}

function invokeBoolCallback(cb: ((value: boolean) => void) | undefined, value: boolean): void {
  if (typeof cb === 'function') cb(value);
}

export function handleDropdownKeyDown(
  event: A11yKeyboardEvent,
  container: A11yElement | null | undefined,
  isOpen: boolean,
  onOpenChange?: (open: boolean) => void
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
  onFocusedDayChange?: (target: GridDateTarget) => void,
  onSelect?: (target: GridDateTarget) => void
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
    const dialog = grid?.closest?.('[role="dialog"]') ?? null;
    const isRange = dialog?.getAttribute?.('data-mode') === 'range';
    const trigger = !isRange ? findOverlayTrigger(dialog ?? grid) : null;
    focusElementSafely(trigger ?? grid?.querySelector?.(`[data-day="${day}"]`));
    return;
  }
  const next = getGridKeyTarget(event.key, event.shiftKey, { year: current.year, month: current.month, day });
  if (!next) return;
  event.preventDefault?.();
  const dialog = grid?.closest?.('[role="dialog"]') ?? null;
  if (typeof onFocusedDayChange === 'function') onFocusedDayChange(next);
  const scope = grid?.isConnected === false && dialog ? dialog : grid;
  focusElementSafely(scope?.querySelector?.(`[data-day="${next.day}"]`));
}

function setElementHidden(el: HTMLElement | null | undefined, hidden: boolean): void {
  if (!el) return;
  el.hidden = hidden;
  if (el.style) el.style.display = hidden ? 'none' : '';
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
    setElementHidden(moreWrap, true);
    setElementHidden(popupSelected, true);
    return;
  }
  const chips = Array.from(chipsWrap.querySelectorAll('[data-kd-chip]') as ArrayLike<HTMLElement>);
  const isFixedOrWrapped = chipsWrap.getAttribute('data-wrapped') === 'true' || chipsWrap.getAttribute('data-fixed-limit') === 'true';
  if (isFixedOrWrapped || chips.length === 0) {
    for (const c of chips) setElementHidden(c, false);
    return;
  }
  for (const c of chips) setElementHidden(c, false);
  setElementHidden(moreWrap, true);

  const innerW = anchor.clientWidth || 0;
  if (innerW <= 0) {
    setElementHidden(popupSelected, true);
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
    setElementHidden(moreWrap, true);
    setElementHidden(popupSelected, true);
    return;
  }

  setElementHidden(moreWrap, false);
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
      setElementHidden(chip, true);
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
    setElementHidden(popupSelected, false);
  } else {
    setElementHidden(moreWrap, true);
    setElementHidden(popupSelected, true);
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
  onClick?: () => void,
  enabled = true
): void {
  if (!enabled || (event.key !== 'Enter' && event.key !== ' ')) return;
  if (event.key === ' ') event.preventDefault?.();
  if (typeof onClick === 'function') onClick();
}

/**
 * URL safety for rendered links. React and Angular neutralise `javascript:` hrefs themselves,
 * Vue and Svelte do not, so every target routes hrefs through this helper for parity.
 * Returns '' for unsafe or empty input so components fall back to their non-link markup.
 */
const SAFE_SCHEME = /^(?:https?|mailto|tel):/i;
const RELATIVE = /^(?:[/?#.]|[^:/?#]*(?:[/?#]|$))/;

export function sanitizeHref(href: unknown): string {
  if (typeof href !== 'string') return '';
  const trimmed = href.trim();
  if (trimmed === '') return '';
  // Browsers ignore ASCII whitespace and control characters inside the scheme (e.g. "java\tscript:").
  const probe = Array.from(trimmed).filter((ch) => ch.charCodeAt(0) > 0x20 && ch.charCodeAt(0) !== 0x7f).join('');
  if (SAFE_SCHEME.test(probe)) return trimmed;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(probe) && RELATIVE.test(probe)) return trimmed;
  return '';
}

export type FloatingPlacement = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export const FLOATING_PLACEMENTS: readonly FloatingPlacement[] = [
  'top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right',
] as const;

export interface ParsedFloatingPlacement {
  placement: FloatingPlacement;
  vertical: 'top' | 'bottom';
  horizontal: 'left' | 'center' | 'right';
}

export function parseFloatingPlacement(placement?: string, fallback: FloatingPlacement = 'top-right'): ParsedFloatingPlacement {
  const safeFallback: FloatingPlacement = (FLOATING_PLACEMENTS as readonly string[]).includes(fallback) ? fallback : 'top-right';
  const valid: FloatingPlacement = placement && (FLOATING_PLACEMENTS as readonly string[]).includes(placement)
    ? (placement as FloatingPlacement)
    : safeFallback;
  const [vertical, horizontal] = valid.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right'];
  return { placement: valid, vertical, horizontal };
}

export function computeDeckOffset(
  slot: number,
  vertical: 'top' | 'bottom' = 'top',
  peek = 10,
  visibleToasts = 3
): { offsetY: number; scale: number; opacity: number; zIndex: number; hidden: boolean } {
  const safeVisible = Math.max(1, Math.floor(visibleToasts || 3));
  const safeSlot = Math.max(0, Math.floor(slot || 0));
  const clamped = Math.min(safeSlot, safeVisible);
  const sign = vertical === 'bottom' ? -1 : 1;
  const offsetY = sign * clamped * Math.max(0, peek);
  const scale = Number(Math.max(0.82, 1 - clamped * 0.045).toFixed(4));
  const hidden = safeSlot >= safeVisible;
  const opacity = hidden ? 0 : Number(Math.max(0.25, 1 - clamped * 0.16).toFixed(4));
  const zIndex = Math.max(1, 50 - safeSlot);
  return { offsetY, scale, opacity, zIndex, hidden };
}

export function computeStackOffset(
  slot: number,
  heights: ReadonlyArray<number>,
  vertical: 'top' | 'bottom' = 'top',
  gap = 10
): { offsetY: number; zIndex: number } {
  const safeSlot = Math.max(0, Math.floor(slot || 0));
  const sumHeights = (heights || [])
    .slice(0, safeSlot)
    .reduce((sum, h) => sum + (Number.isFinite(h) && h > 0 ? h : 52), 0);
  const sign = vertical === 'bottom' ? -1 : 1;
  const offsetY = sign * (sumHeights + safeSlot * Math.max(0, gap));
  const zIndex = Math.max(1, 50 - safeSlot);
  return { offsetY, zIndex };
}

export function computeStackTrackHeight(
  heights: ReadonlyArray<number>,
  expanded: boolean,
  gap = 10,
  peek = 10
): number {
  if (!heights || heights.length === 0) return 0;
  const norm = heights.map((h) => (Number.isFinite(h) && h > 0 ? h : 52));
  if (!expanded) {
    return norm[0]! + Math.min(norm.length - 1, 2) * Math.max(0, peek) + 8;
  }
  const total = norm.reduce((sum, h) => sum + h, 0);
  return total + (norm.length - 1) * Math.max(0, gap) + 8;
}

export type SwipeDirection = 'left' | 'right' | 'up' | 'down';

export const DEFAULT_SWIPE_DIRECTIONS: readonly SwipeDirection[] = ['left', 'right'] as const;
export const DEFAULT_SWIPE_THRESHOLD = 56;
export const SWIPE_FLICK_VELOCITY = 0.11;

export interface SwipeDisplacement {
  offsetX: number;
  offsetY: number;
  opacity: number;
  progress: number;
  shouldDismiss: boolean;
  direction?: SwipeDirection | null;
}

export function resolveSwipeDirections(
  placement?: string,
  swipeDirections?: readonly SwipeDirection[]
): readonly SwipeDirection[] {
  if (swipeDirections && swipeDirections.length > 0) return swipeDirections;
  if (placement === 'top-center') return ['left', 'right', 'up'];
  if (placement === 'bottom-center') return ['left', 'right', 'down'];
  return DEFAULT_SWIPE_DIRECTIONS;
}

function makeSwipeResult(
  offsetX: number,
  offsetY: number,
  rawProgress: number,
  shouldDismiss: boolean,
  direction: SwipeDirection | null = null
): SwipeDisplacement {
  const progress = Math.min(1, Math.max(0, rawProgress));
  return {
    offsetX: Math.round(offsetX),
    offsetY: Math.round(offsetY),
    opacity: Number(Math.max(0, 1 - progress * 0.85).toFixed(4)),
    progress: Number(progress.toFixed(4)),
    shouldDismiss,
    direction,
  };
}

export function computeSwipeDisplacement(
  deltaX: number,
  deltaY: number,
  placement?: string,
  threshold = DEFAULT_SWIPE_THRESHOLD,
  swipeDirections?: readonly SwipeDirection[],
  elapsedMs?: number
): SwipeDisplacement {
  const safeThreshold = Number.isFinite(threshold) && threshold > 12 ? threshold : DEFAULT_SWIPE_THRESHOLD;
  const dx = Number.isFinite(deltaX) ? deltaX : 0;
  const dy = Number.isFinite(deltaY) ? deltaY : 0;
  if (dx === 0 && dy === 0) return { offsetX: 0, offsetY: 0, opacity: 1, progress: 0, shouldDismiss: false, direction: null };
  const dirs = resolveSwipeDirections(placement, swipeDirections);
  const allowsVertical = dirs.includes('up') || dirs.includes('down');
  const allowsHorizontal = dirs.includes('left') || dirs.includes('right');
  const vDir: SwipeDirection = dy < 0 ? 'up' : 'down';
  const hDir: SwipeDirection = dx < 0 ? 'left' : 'right';
  const useVertical = allowsVertical && (!allowsHorizontal || (Math.abs(dy) > Math.abs(dx) && (dirs.includes(vDir) || Math.abs(dx) < 8)));
  if (useVertical) {
    const allowed = dirs.includes(vDir);
    const dist = Math.abs(dy);
    const vThresh = safeThreshold * 0.75;
    const velocity = elapsedMs && elapsedMs > 0 ? dist / elapsedMs : 0;
    const flick = dist >= 16 && velocity > SWIPE_FLICK_VELOCITY;
    return makeSwipeResult(0, allowed ? dy : dy * 0.2, allowed ? dist / vThresh : 0, allowed && (dist >= vThresh || flick), allowed ? vDir : null);
  }
  const allowed = dirs.includes(hDir);
  const dist = Math.abs(dx);
  const velocity = elapsedMs && elapsedMs > 0 ? dist / elapsedMs : 0;
  const flick = dist >= 18 && velocity > SWIPE_FLICK_VELOCITY;
  return makeSwipeResult(allowed ? dx : dx * 0.2, 0, allowed ? dist / safeThreshold : 0, allowed && (dist >= safeThreshold || flick), allowed ? hDir : null);
}

export function isInteractiveDragTarget(target: unknown): boolean {
  let node = target as { tagName?: string; getAttribute?: (k: string) => string | null; parentElement?: unknown } | null;
  for (let depth = 0; node && depth < 6; depth++) {
    const tag = typeof node.tagName === 'string' ? node.tagName.toUpperCase() : '';
    if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    const role = typeof node.getAttribute === 'function' ? node.getAttribute('role') : null;
    if (role === 'button' || role === 'link') return true;
    node = (node.parentElement as typeof node) || null;
  }
  return false;
}

export function mergeDragStyle(
  baseStyle: Record<string, string> | undefined,
  dragging: boolean,
  deltaX: number,
  deltaY: number,
  placement?: string,
  threshold = DEFAULT_SWIPE_THRESHOLD,
  swipeDirections?: readonly SwipeDirection[],
  dismissedDirection?: SwipeDirection | null
): Record<string, string> | undefined {
  if (dismissedDirection) {
    const tx = dismissedDirection === 'left' ? '-120%' : dismissedDirection === 'right' ? '120%' : '0px';
    const ty = dismissedDirection === 'up' ? '-120%' : dismissedDirection === 'down' ? '120%' : '0px';
    return {
      ...baseStyle,
      transform: `translate3d(${tx}, ${ty}, 0)`,
      opacity: '0',
      pointerEvents: 'none',
      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out',
    };
  }
  if (!dragging && deltaX === 0 && deltaY === 0) return baseStyle;
  const swipe = computeSwipeDisplacement(deltaX, deltaY, placement, threshold, swipeDirections);
  if (!dragging && swipe.offsetX === 0 && swipe.offsetY === 0) return baseStyle;
  const dirs = resolveSwipeDirections(placement, swipeDirections);
  const allowsVertical = dirs.includes('up') || dirs.includes('down');
  const baseTransform = baseStyle?.transform ? `${baseStyle.transform} ` : '';
  const baseOpacity = baseStyle?.opacity !== undefined ? Number(baseStyle.opacity) : 1;
  const mergedOpacity = Number.isFinite(baseOpacity) ? Number((baseOpacity * swipe.opacity).toFixed(4)) : swipe.opacity;
  return {
    ...baseStyle,
    transform: `${baseTransform}translate3d(${swipe.offsetX}px, ${swipe.offsetY}px, 0)`.trim(),
    opacity: String(mergedOpacity),
    transition: dragging ? 'none' : (baseStyle?.transition || 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease'),
    userSelect: dragging ? 'none' : (baseStyle?.userSelect || ''),
    touchAction: allowsVertical ? 'none' : 'pan-y',
  };
}

export function setPointerCaptureSafe(target: unknown, pointerId?: number, capture = true): void {
  if (typeof pointerId !== 'number') return;
  const el = target as { setPointerCapture?: (id: number) => void; releasePointerCapture?: (id: number) => void } | null;
  try {
    if (capture) el?.setPointerCapture?.(pointerId);
    else el?.releasePointerCapture?.(pointerId);
  } catch {
    // Ignore detached or synthetic DOM elements
  }
}

export interface DragTimerBag {
  isDragging: boolean;
  startX: number;
  startY: number;
  deltaX: number;
  deltaY: number;
  startedDragAt: number;
  pointerId: number | null;
  hasMoved: boolean;
  lastSwipeDirection: SwipeDirection | null;
  windowCleanup: (() => void) | null;
  timerId: number;
  startedAt: number;
  remainingMs: number;
  isPaused: boolean;
}

export function createDragTimerBag(): DragTimerBag {
  return {
    isDragging: false, startX: 0, startY: 0, deltaX: 0, deltaY: 0,
    startedDragAt: 0, pointerId: null, hasMoved: false, lastSwipeDirection: null, windowCleanup: null,
    timerId: 0, startedAt: 0, remainingMs: 0, isPaused: false,
  };
}

export function getBagDeltaX(bag: DragTimerBag): number { return bag.deltaX; }
export function getBagDeltaY(bag: DragTimerBag): number { return bag.deltaY; }

function detachWindowDragListeners(bag: DragTimerBag): void {
  if (bag.windowCleanup) {
    bag.windowCleanup();
    bag.windowCleanup = null;
  }
}

export function stopBagDrag(bag: DragTimerBag): boolean {
  const wasDragging = bag.isDragging;
  detachWindowDragListeners(bag);
  bag.isDragging = false;
  bag.deltaX = 0;
  bag.deltaY = 0;
  bag.pointerId = null;
  bag.hasMoved = false;
  return wasDragging;
}

export function stopBagTimer(bag: DragTimerBag): void {
  if (bag.timerId) {
    clearTimeout(bag.timerId);
    bag.timerId = 0;
  }
}

export function armBagTimer(bag: DragTimerBag, ms: number, open: boolean | undefined, onExpire?: () => void): void {
  stopBagTimer(bag);
  bag.remainingMs = ms;
  if (ms > 0 && open !== false && !bag.isPaused) {
    bag.startedAt = Date.now();
    bag.timerId = Number(setTimeout(() => { bag.timerId = 0; onExpire?.(); }, ms));
  }
}

export function pauseBagTimer(bag: DragTimerBag): void {
  if (bag.timerId && !bag.isPaused) {
    stopBagTimer(bag);
    bag.remainingMs = Math.max(1, bag.remainingMs - (Date.now() - bag.startedAt));
    bag.isPaused = true;
  }
}

export function resumeBagTimer(bag: DragTimerBag, open: boolean | undefined, onExpire?: () => void): void {
  if (bag.isPaused && !bag.isDragging) {
    bag.isPaused = false;
    if (bag.remainingMs > 0) armBagTimer(bag, bag.remainingMs, open, onExpire);
  }
}

export function startBagDrag(
  bag: DragTimerBag,
  e: { button?: number; buttons?: number; pointerType?: string; clientX?: number; clientY?: number; pointerId?: number; target?: unknown; currentTarget?: unknown },
  draggable?: boolean,
  onForcedEnd?: (ev: unknown, cancelled: boolean) => void
): boolean {
  if (draggable === false || (typeof e.button === 'number' && e.button !== 0) || isInteractiveDragTarget(e.target)) return false;
  if (bag.isDragging) stopBagDrag(bag);
  pauseBagTimer(bag);
  bag.isDragging = true;
  bag.startX = e.clientX || 0;
  bag.startY = e.clientY || 0;
  bag.deltaX = 0;
  bag.deltaY = 0;
  bag.startedDragAt = Date.now();
  bag.pointerId = typeof e.pointerId === 'number' ? e.pointerId : null;
  bag.hasMoved = false;
  bag.lastSwipeDirection = null;
  setPointerCaptureSafe(e.currentTarget, bag.pointerId ?? undefined, true);
  const targetEl = e.currentTarget as { ownerDocument?: { defaultView?: Window | null } } | null | undefined;
  const win = targetEl?.ownerDocument?.defaultView || (typeof window !== 'undefined' ? window : null);
  if (win && typeof win.addEventListener === 'function' && onForcedEnd) {
    const onWinUp = (ev: Event) => { if (bag.isDragging) onForcedEnd(ev, false); };
    const onWinCancel = (ev: Event) => { if (bag.isDragging) onForcedEnd(ev, true); };
    win.addEventListener('pointerup', onWinUp, true);
    win.addEventListener('pointercancel', onWinCancel, true);
    win.addEventListener('blur', onWinCancel);
    bag.windowCleanup = () => {
      win.removeEventListener('pointerup', onWinUp, true);
      win.removeEventListener('pointercancel', onWinCancel, true);
      win.removeEventListener('blur', onWinCancel);
    };
  }
  return true;
}

export function moveBagDrag(
  bag: DragTimerBag,
  e: { clientX?: number; clientY?: number; buttons?: number; pointerType?: string; pointerId?: number; currentTarget?: unknown },
  onForcedEnd?: (ev: unknown, cancelled: boolean) => void
): boolean {
  if (!bag.isDragging) return false;
  if (e.pointerType !== 'touch' && typeof e.buttons === 'number' && e.buttons === 0) {
    if (onForcedEnd) onForcedEnd(e, true);
    else stopBagDrag(bag);
    return false;
  }
  const dx = (e.clientX || 0) - bag.startX;
  const dy = (e.clientY || 0) - bag.startY;
  if (!bag.hasMoved) {
    if (Math.hypot(dx, dy) < 4) return false;
    bag.hasMoved = true;
  }
  bag.deltaX = dx;
  bag.deltaY = dy;
  return true;
}

export function endBagDrag(
  bag: DragTimerBag,
  e: { pointerId?: number; currentTarget?: unknown } | undefined,
  placement?: string,
  threshold?: number,
  cancelled = false,
  swipeDirections?: readonly SwipeDirection[]
): boolean {
  if (!bag.isDragging) return false;
  detachWindowDragListeners(bag);
  setPointerCaptureSafe(e?.currentTarget, bag.pointerId ?? e?.pointerId, false);
  const elapsedMs = Math.max(1, Date.now() - bag.startedDragAt);
  const swipe = computeSwipeDisplacement(bag.deltaX, bag.deltaY, placement, threshold, swipeDirections, elapsedMs);
  const hit = !cancelled && swipe.shouldDismiss;
  bag.lastSwipeDirection = hit ? (swipe.direction ?? null) : null;
  bag.isDragging = false;
  bag.deltaX = 0;
  bag.deltaY = 0;
  bag.pointerId = null;
  bag.hasMoved = false;
  return hit;
}

export const MAX_EXPANDED_VIEWPORT_PX = 380;

export interface FloatingCardStyleOptions {
  slot: number;
  expanded: boolean;
  heights: readonly number[];
  vertical: 'top' | 'bottom';
  horizontal: 'left' | 'center' | 'right';
  isDismissing?: boolean;
  dismissDirection?: SwipeDirection | null;
  offsetY?: number;
  isEntering?: boolean;
  gapPx?: number;
  visibleToasts?: number;
}

export function resolveFloatingCardStyle(opts: FloatingCardStyleOptions): Record<string, string> {
  const anchorProp = opts.vertical === 'bottom' ? 'bottom' : 'top';
  const base: Record<string, string> = { position: 'absolute', left: '0px', right: '0px', [anchorProp]: '0px' };
  const gap = opts.gapPx ?? 10;

  if (opts.isDismissing) {
    const dir = opts.dismissDirection;
    const slideX = dir === 'left' ? '-120%' : dir === 'right' ? '120%' : dir === 'up' || dir === 'down' ? '0px'
      : opts.horizontal === 'left' ? '-120%' : opts.horizontal === 'center' ? '0px' : '120%';
    const targetY = opts.expanded
      ? (dir === 'up' ? '-120%' : dir === 'down' ? '120%' : '0px')
      : (dir === 'up' ? '-120%' : dir === 'down' ? '120%'
        : !dir && opts.horizontal === 'center' ? (opts.vertical === 'bottom' ? '120%' : '-120%') : `${opts.offsetY || 0}px`);
    return {
      ...(opts.expanded ? { position: 'relative', width: '100%' } : base),
      transform: `translate3d(${slideX}, ${targetY}, 0) scale(0.95)`,
      opacity: '0',
      visibility: 'visible',
      zIndex: '100',
      pointerEvents: 'none',
      transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out',
    };
  }

  if (opts.isEntering) {
    const enterX = opts.horizontal === 'left' ? '-40px' : opts.horizontal === 'center' ? '0px' : '40px';
    const enterY = opts.horizontal === 'center' ? (opts.vertical === 'bottom' ? '20px' : '-20px') : '0px';
    return {
      ...base,
      transform: `translate3d(${enterX}, ${enterY}, 0) scale(0.94)`,
      opacity: '0',
      visibility: 'visible',
      zIndex: '50',
      pointerEvents: 'none',
      transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease',
    };
  }

  if (!opts.expanded) {
    const deck = computeDeckOffset(opts.slot, opts.vertical, gap, opts.visibleToasts);
    return {
      ...base,
      transform: `translate3d(0, ${deck.offsetY}px, 0) scale(${deck.scale})`,
      opacity: String(deck.opacity),
      visibility: deck.hidden ? 'hidden' : 'visible',
      zIndex: String(deck.zIndex),
      pointerEvents: opts.slot === 0 ? 'auto' : 'none',
      transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease',
    };
  }

  const stack = computeStackOffset(opts.slot, opts.heights, opts.vertical, gap);
  return {
    position: 'relative',
    width: '100%',
    transform: 'translate3d(0, 0, 0) scale(1)',
    opacity: '1',
    visibility: 'visible',
    zIndex: String(stack.zIndex),
    pointerEvents: 'auto',
    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease',
  };
}

export interface FloatingRegionItem {
  id: string;
  placement?: string;
  showDescription?: boolean;
}

export interface FloatingRegionCard<T extends FloatingRegionItem> {
  entry: T;
  isDismissing: boolean;
  offsetY: number;
  style: Record<string, string>;
}

export interface FloatingRegion<T extends FloatingRegionItem> {
  placement: FloatingPlacement;
  expanded: boolean;
  trackH: number;
  viewportH: number;
  activeCount: number;
  hiddenCount: number;
  cards: FloatingRegionCard<T>[];
}

export function buildFloatingRegions<T extends FloatingRegionItem>(opts: {
  items: readonly T[];
  dismissingMap?: Readonly<Record<string, boolean>>;
  dismissDirections?: Readonly<Record<string, SwipeDirection>>;
  enteringMap?: Readonly<Record<string, boolean>>;
  hoveredByPlacement?: Readonly<Record<string, boolean>>;
  heights?: Readonly<Record<string, number>>;
  dismissingOffsets?: Readonly<Record<string, number>>;
  maxExpandedViewportPx?: number;
  gapPx?: number;
  visibleToasts?: number;
  forceExpanded?: boolean;
}): FloatingRegion<T>[] {
  const list = opts.items || [];
  if (list.length === 0) return [];
  const dismissingMap = opts.dismissingMap || {};
  const dismissDirections = opts.dismissDirections || {};
  const enteringMap = opts.enteringMap || {};
  const hoveredByPlacement = opts.hoveredByPlacement || {};
  const heights = opts.heights || {};
  const dismissingOffsets = opts.dismissingOffsets || {};
  const maxViewport = opts.maxExpandedViewportPx ?? MAX_EXPANDED_VIEWPORT_PX;
  const gap = opts.gapPx ?? 10;
  const visibleToasts = Math.max(1, Math.floor(opts.visibleToasts ?? 3));
  const grouped = groupByKey(list, (item) => item.placement || 'top-right');

  return FLOATING_PLACEMENTS.reduce<FloatingRegion<T>[]>((acc, placement) => {
    const entries = grouped[placement];
    if (!entries || entries.length === 0) return acc;

    const activeEntries = entries.filter((e) => !dismissingMap[e.id]);
    const expanded = Boolean(opts.forceExpanded || (activeEntries.length > 1 && hoveredByPlacement[placement]));
    const parsed = parseFloatingPlacement(placement);
    const activeMeasured = activeEntries.map((e) => heights[e.id] || (e.showDescription ? 80 : 52));
    const trackH = computeStackTrackHeight(activeMeasured.length > 0 ? activeMeasured : [56], expanded, gap, gap);
    const viewportH = expanded ? Math.min(trackH + 24, maxViewport) : trackH;

    let activeSlot = 0;
    const cards = entries.map((entry) => {
      const isDismissing = Boolean(dismissingMap[entry.id]);
      const isEntering = Boolean(enteringMap[entry.id]);
      const slot = isDismissing ? 0 : activeSlot++;
      const offsetY = isDismissing
        ? (dismissingOffsets[entry.id] || 0)
        : expanded
          ? computeStackOffset(slot, activeMeasured, parsed.vertical, gap).offsetY
          : computeDeckOffset(slot, parsed.vertical, gap, visibleToasts).offsetY;
      return {
        entry,
        isDismissing,
        offsetY,
        style: resolveFloatingCardStyle({
          slot,
          expanded,
          heights: activeMeasured,
          vertical: parsed.vertical,
          horizontal: parsed.horizontal,
          isDismissing,
          dismissDirection: dismissDirections[entry.id] || null,
          offsetY,
          isEntering,
          gapPx: gap,
          visibleToasts,
        }),
      };
    });

    acc.push({
      placement,
      expanded,
      trackH,
      viewportH,
      activeCount: activeEntries.length,
      hiddenCount: Math.max(0, activeEntries.length - visibleToasts),
      cards,
    });
    return acc;
  }, []);
}

/// <reference lib="dom" />
import { autoUpdate, computePosition, flip, hide, offset, shift, size, type Placement } from '@floating-ui/dom';

export interface FloatingAnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FloatingVirtualAnchor {
  getBoundingClientRect(): FloatingAnchorRect;
  contextElement?: Element;
}

/**
 * Collision-aware positioning for overlays marked in markup: the floating element carries
 * `data-floating="<placement>"` (and optional `data-floating-offset`, `data-floating-flip="any"`),
 * its anchor carries `data-floating-anchor` (defaults to the root or explicit `options.anchor`);
 * `data-floating-width="anchor"` matches the anchor width and `data-floating-fit="height"` caps
 * the height to the space left in the viewport. Uses `position: fixed`, so ancestors with
 * `overflow: hidden` no longer clip the overlay; CSS position classes stay as the SSR fallback.
 */
/** Duck-typed so nodes from another realm (iframes) qualify; `instanceof Element` would reject them. */
function isElementLike(value: unknown): value is Element {
  const el = value as { querySelector?: unknown; getBoundingClientRect?: unknown } | null | undefined;
  return typeof el?.querySelector === 'function' && typeof el?.getBoundingClientRect === 'function';
}

function isAnchorLike(value: unknown): value is Element | FloatingVirtualAnchor {
  const el = value as { getBoundingClientRect?: unknown } | null | undefined;
  return typeof el?.getBoundingClientRect === 'function';
}

export interface FloatingAttachOptions {
  track?: boolean;
  floatingSelector?: string;
  anchor?: unknown;
  preservePositionOnStop?: boolean;
}

export interface FloatingTriggerPatch {
  hovered?: boolean;
  focused?: boolean;
  open?: boolean;
  anchor?: unknown;
  forceUpdate?: boolean;
}

const POSITION_KEYS = ['position', 'left', 'top', 'right', 'bottom', 'margin', 'translate', 'transform', 'maxHeight', 'width'] as const;
const VIEWPORT_PADDING = 8;

const floatingGen = new WeakMap<HTMLElement, number>();

function bumpGen(floating: HTMLElement): number {
  const next = (floatingGen.get(floating) || 0) + 1;
  floatingGen.set(floating, next);
  return next;
}

function readPlacement(el: Element): Placement {
  const value = el.getAttribute('data-floating') || 'bottom-start';
  return /^(top|bottom|left|right)(-(start|end))?$/.test(value) ? (value as Placement) : 'bottom-start';
}

function readOffset(el: Element): number {
  const raw = el.getAttribute('data-floating-offset');
  const parsed = raw === null || raw === '' ? Number.NaN : Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 8;
}

function resetPosition(floating: HTMLElement): void {
  bumpGen(floating);
  for (const key of POSITION_KEYS) floating.style[key] = '';
  floating.removeAttribute('data-side');
  floating.removeAttribute('data-align');
  floating.removeAttribute('data-reference-hidden');
}

export function positionFloating(anchor: Element | FloatingVirtualAnchor, floating: HTMLElement): Promise<void> {
  const gen = bumpGen(floating);
  if (floating.style.position !== 'fixed') floating.style.position = 'fixed';
  const flipOptions = floating.getAttribute('data-floating-flip') === 'any'
    ? { padding: VIEWPORT_PADDING, fallbackAxisSideDirection: 'start' as const, fallbackStrategy: 'bestFit' as const }
    : { padding: VIEWPORT_PADDING };
  return computePosition(anchor, floating, {
    strategy: 'fixed',
    placement: readPlacement(floating),
    middleware: [
      offset(readOffset(floating)),
      flip(flipOptions),
      shift({ padding: VIEWPORT_PADDING }),
      size({
        padding: VIEWPORT_PADDING,
        apply: ({ availableHeight, rects }) => {
          if (floating.getAttribute('data-floating-fit') === 'height') floating.style.maxHeight = `${Math.max(0, Math.floor(availableHeight))}px`;
          if (floating.getAttribute('data-floating-width') === 'anchor') floating.style.width = `${rects.reference.width}px`;
        },
      }),
      hide({ padding: VIEWPORT_PADDING }),
    ],
  }).then(({ x, y, placement, middlewareData }) => {
    if (floatingGen.get(floating) !== gen) return;
    Object.assign(floating.style, { position: 'fixed', left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto', margin: '0', translate: 'none', transform: 'none' });
    const [side, align] = placement.split('-');
    floating.setAttribute('data-side', side!);
    floating.setAttribute('data-align', align || 'center');
    if (middlewareData.hide?.referenceHidden) floating.setAttribute('data-reference-hidden', 'true');
    else floating.removeAttribute('data-reference-hidden');
  });
}

function resolveFloatingPair(root: Element, options: FloatingAttachOptions): { anchor: Element | FloatingVirtualAnchor; floating: HTMLElement } | null {
  const floating = (options.floatingSelector ? root.querySelector(options.floatingSelector) : root.querySelector('[data-floating]')) as HTMLElement | null;
  if (!floating) return null;
  const anchor: Element | FloatingVirtualAnchor = isAnchorLike(options.anchor)
    ? options.anchor
    : (typeof root.hasAttribute === 'function' && root.hasAttribute('data-floating-anchor')
      ? root
      : (root.querySelector('[data-floating-anchor]') ?? root));
  return { anchor, floating };
}

/** Positions the root's floating part and keeps it in place on scroll/resize; returns the cleanup. */
export function attachFloating(root: unknown, options: FloatingAttachOptions = {}): () => void {
  if (!isElementLike(root) || typeof window === 'undefined') return () => {};
  const pair = resolveFloatingPair(root, options);
  if (!pair) return () => {};
  const { anchor, floating } = pair;
  const update = () => { void positionFloating(anchor, floating); };
  const stop = options.track === false ? (update(), () => {}) : autoUpdate(anchor, floating, update);
  return () => {
    stop();
    if (options.preservePositionOnStop) bumpGen(floating);
    else resetPosition(floating);
  };
}

interface FloatingTriggerEntry {
  hovered: boolean;
  focused: boolean;
  open: boolean;
  anchor: unknown;
  floatingSelector?: string;
  stop: (() => void) | null;
}

const triggerRegistry = new WeakMap<Element, FloatingTriggerEntry>();

/** Manages persistent autoUpdate tracking across overlapping hover, focus, and open triggers. */
export function setFloatingTriggerState(root: unknown, patch: FloatingTriggerPatch, options: FloatingAttachOptions = {}): void {
  if (!isElementLike(root) || typeof window === 'undefined') return;
  let entry = triggerRegistry.get(root);
  if (!entry) {
    entry = { hovered: false, focused: false, open: false, anchor: undefined, floatingSelector: options.floatingSelector, stop: null };
    triggerRegistry.set(root, entry);
  }
  const prevAnchor = entry.anchor;
  if (patch.hovered !== undefined) entry.hovered = patch.hovered;
  if (patch.focused !== undefined) entry.focused = patch.focused;
  if (patch.open !== undefined) entry.open = patch.open;
  if ('anchor' in patch) entry.anchor = patch.anchor;
  if (options.floatingSelector) entry.floatingSelector = options.floatingSelector;

  const active = entry.hovered || entry.focused || entry.open;
  if (!active) {
    if (entry.stop) {
      entry.stop();
      entry.stop = null;
    }
    return;
  }
  if (!entry.stop || prevAnchor !== entry.anchor) {
    entry.stop?.();
    entry.stop = attachFloating(root, { floatingSelector: entry.floatingSelector, anchor: entry.anchor, preservePositionOnStop: true });
  } else if (patch.forceUpdate) {
    const pair = resolveFloatingPair(root, { floatingSelector: entry.floatingSelector, anchor: entry.anchor });
    if (pair) void positionFloating(pair.anchor, pair.floating);
  }
}

/** Stops any active autoUpdate tracking for a root element (call on unmount). */
export function detachFloating(root: unknown): void {
  if (!isElementLike(root)) return;
  const entry = triggerRegistry.get(root);
  if (!entry) return;
  entry.stop?.();
  entry.stop = null;
  const pair = resolveFloatingPair(root, { floatingSelector: entry.floatingSelector, anchor: entry.anchor });
  if (pair) resetPosition(pair.floating);
  triggerRegistry.delete(root);
}

/// <reference lib="dom" />
/**
 * Modal layer & interaction helpers for `Dialog`:
 * - `openModalLayer`: portals the layer to `document.body` (targets without a framework portal),
 *   marks other body children `inert`, locks page scroll (ref-counted, optional), and maintains a
 *   per-document modal stack so only the topmost modal responds to `Escape`.
 * - `syncDialogAria`: wires `aria-labelledby` / `aria-describedby` from `[data-dialog-title]` and
 *   `[data-dialog-description]` when `aria-label` is not explicitly set.
 * - Dismiss handlers enforcing strict precedence: `preventClose` > nested `defaultPrevented` >
 *   stacked modal topmost > `onInteractOutside`/`onEscapeKeyDown` `preventDefault()` > flags.
 */
const scrollLocks = new WeakMap<Document, { count: number; overflow: string; paddingRight: string }>();
const modalStacks = new WeakMap<Document, HTMLElement[]>();
const surfaceDragOrigins = new WeakSet<object>();

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
export type DialogEmitterOrFn<T = void> = (value: T) => void;

export interface DialogDismissOptions {
  preventClose?: boolean;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  inline?: boolean;
  onInteractOutside?: DialogEmitterOrFn<any>;
  onEscapeKeyDown?: DialogEmitterOrFn<any>;
  onCancel?: DialogEmitterOrFn<void>;
  onClose?: DialogEmitterOrFn<void>;
  onOpenChange?: DialogEmitterOrFn<boolean>;
}

const DIALOG_SIZE_CLASSES: Record<DialogSize, string> = {
  sm: 'kd:max-w-sm',
  md: 'kd:max-w-lg',
  lg: 'kd:max-w-2xl',
  xl: 'kd:max-w-4xl',
  full: 'kd:max-w-[calc(100vw-2rem)]',
};

export function getDialogSizeClass(size?: string): string {
  return (size && size in DIALOG_SIZE_CLASSES ? DIALOG_SIZE_CLASSES[size as DialogSize] : DIALOG_SIZE_CLASSES.md);
}

function lockScroll(doc: Document): () => void {
  const body = doc.body;
  const current = scrollLocks.get(doc);
  if (current) {
    current.count += 1;
  } else {
    const scrollbar = (doc.defaultView?.innerWidth ?? 0) - doc.documentElement.clientWidth;
    scrollLocks.set(doc, { count: 1, overflow: body.style.overflow, paddingRight: body.style.paddingRight });
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
  }
  return () => {
    const lock = scrollLocks.get(doc);
    if (!lock) return;
    lock.count -= 1;
    if (lock.count > 0) return;
    body.style.overflow = lock.overflow;
    body.style.paddingRight = lock.paddingRight;
    scrollLocks.delete(doc);
  };
}

function makeOthersInert(doc: Document, layer: HTMLElement): () => void {
  const marked = Array.from(doc.body.children).filter((el) => el !== layer && !el.contains(layer) && !el.hasAttribute('inert'));
  marked.forEach((el) => el.setAttribute('inert', ''));
  return () => marked.forEach((el) => el.removeAttribute('inert'));
}

function portalToBody(doc: Document, layer: HTMLElement): () => void {
  const parent = layer.parentNode;
  if (!parent || parent === doc.body) return () => {};
  const placeholder = doc.createComment('kd-modal-layer');
  parent.insertBefore(placeholder, layer);
  doc.body.appendChild(layer);
  return () => {
    if (layer.parentNode === doc.body && placeholder.parentNode) placeholder.parentNode.insertBefore(layer, placeholder);
    placeholder.remove();
  };
}

function pushModal(doc: Document, layer: HTMLElement): () => void {
  const stack = modalStacks.get(doc) ?? [];
  const next = stack.filter((el) => el !== layer);
  next.push(layer);
  modalStacks.set(doc, next);
  return () => {
    const cur = modalStacks.get(doc);
    if (!cur) return;
    const filtered = cur.filter((el) => el !== layer);
    if (filtered.length > 0) modalStacks.set(doc, filtered);
    else modalStacks.delete(doc);
  };
}

export function isTopModal(layer: HTMLElement | null | undefined): boolean {
  const doc = layer?.ownerDocument;
  if (!layer || !doc) return true;
  const stack = modalStacks.get(doc);
  if (!stack || stack.length === 0) return true;
  return stack[stack.length - 1] === layer;
}

export function openModalLayer(
  layer: HTMLElement | null | undefined,
  options: { portal: boolean; lockScroll?: boolean }
): () => void {
  const doc = layer?.ownerDocument;
  if (!layer || !doc?.body) return () => {};
  const popStack = pushModal(doc, layer);
  const restorePortal = options.portal ? portalToBody(doc, layer) : () => {};
  const restoreInert = makeOthersInert(doc, layer);
  const unlockScroll = options.lockScroll === false ? () => {} : lockScroll(doc);
  return () => {
    popStack();
    restoreInert();
    unlockScroll();
    restorePortal();
  };
}

function applyDialogAriaNow(surface: HTMLElement, prefix: string): void {
  const explicitLabel = surface.getAttribute('aria-label')?.trim();
  if (explicitLabel) {
    if (surface.hasAttribute?.('aria-labelledby') || surface.getAttribute('aria-labelledby')) {
      surface.removeAttribute('aria-labelledby');
    }
  } else {
    const titleEl = surface.querySelector<HTMLElement>('[data-dialog-title]');
    if (titleEl) {
      if (!titleEl.id) titleEl.id = `${prefix}-title`;
      if (surface.getAttribute('aria-labelledby') !== titleEl.id) {
        surface.setAttribute('aria-labelledby', titleEl.id);
      }
    } else {
      const existing = surface.getAttribute('aria-labelledby');
      if (existing && !surface.ownerDocument?.getElementById(existing)) surface.removeAttribute('aria-labelledby');
    }
  }
  const descEl = surface.querySelector<HTMLElement>('[data-dialog-description]');
  if (descEl) {
    if (!descEl.id) descEl.id = `${prefix}-description`;
    if (surface.getAttribute('aria-describedby') !== descEl.id) {
      surface.setAttribute('aria-describedby', descEl.id);
    }
  } else {
    const existing = surface.getAttribute('aria-describedby');
    if (existing && !surface.ownerDocument?.getElementById(existing)) surface.removeAttribute('aria-describedby');
  }
}

export function syncDialogAria(surface: HTMLElement | null | undefined, baseId?: string): void {
  if (!surface || typeof surface.querySelector !== 'function') return;
  const prefix = baseId && baseId.trim() !== '' ? baseId.trim() : 'dialog';
  applyDialogAriaNow(surface, prefix);
}

function emitDialogCallback<T>(cb: DialogEmitterOrFn<T> | undefined, value: T): boolean {
  if (typeof cb === 'function') {
    cb(value);
    return true;
  }
  return false;
}

function invokeDismiss(opts: DialogDismissOptions): void {
  if (emitDialogCallback(opts.onCancel, undefined)) return;
  if (emitDialogCallback(opts.onClose, undefined)) return;
  emitDialogCallback(opts.onOpenChange, false);
}

export function markDialogSurfacePointerDown(event: { currentTarget?: unknown } | null | undefined): void {
  const surface = event?.currentTarget as { closest?: (s: string) => object | null } | null | undefined;
  const layer = surface?.closest?.('[data-modal-layer]') ?? surface;
  if (layer) surfaceDragOrigins.add(layer);
}

export function handleDialogBackdropClick(
  event: { target?: unknown; currentTarget?: unknown; defaultPrevented?: boolean; preventDefault?: () => void } | null | undefined,
  opts: DialogDismissOptions
): void {
  const backdrop = event?.currentTarget as { closest?: (s: string) => object | null } | null | undefined;
  const layer = backdrop?.closest?.('[data-modal-layer]') ?? backdrop;
  if (layer && surfaceDragOrigins.has(layer)) {
    surfaceDragOrigins.delete(layer);
    return;
  }
  if (event && event.currentTarget !== undefined && event.target !== undefined && event.target !== event.currentTarget) return;
  if (opts.preventClose || opts.closeOnBackdropClick === false) return;
  emitDialogCallback(opts.onInteractOutside, event);
  if (event?.defaultPrevented) return;
  invokeDismiss(opts);
}

export function handleDialogKeyDown(
  event: { key?: string; currentTarget?: unknown; defaultPrevented?: boolean; preventDefault?: () => void } | null | undefined,
  opts: DialogDismissOptions
): void {
  if (event?.key !== 'Escape') return;
  if (opts.preventClose || event.defaultPrevented) return;
  const surface = event.currentTarget as { closest?: (s: string) => HTMLElement | null } | null | undefined;
  const layer = surface?.closest?.('[data-modal-layer]') ?? null;
  if (!opts.inline && layer && !isTopModal(layer)) return;
  if (opts.closeOnEscape === false) return;
  emitDialogCallback(opts.onEscapeKeyDown, event);
  if (event.defaultPrevented) return;
  event.preventDefault?.();
  invokeDismiss(opts);
}

export function handleDialogSurfaceClick(
  event: { target?: unknown; currentTarget?: unknown } | null | undefined,
  opts: DialogDismissOptions
): void {
  const surface = event?.currentTarget as { closest?: (s: string) => object | null; contains?: (n: unknown) => boolean } | null | undefined;
  const layer = surface?.closest?.('[data-modal-layer]') ?? surface;
  if (layer) surfaceDragOrigins.delete(layer);
  if (opts.preventClose) return;
  const target = event?.target as { closest?: (s: string) => (HTMLElement & { disabled?: boolean }) | null } | null | undefined;
  const closeTrigger = target?.closest?.('[data-dialog-close]');
  if (!closeTrigger) return;
  if (surface?.contains && !surface.contains(closeTrigger)) return;
  if (closeTrigger.disabled || closeTrigger.getAttribute?.('aria-disabled') === 'true') return;
  invokeDismiss(opts);
}

export function groupByKey<T, K extends string>(
  items: ReadonlyArray<T>,
  getKey: (item: T) => K
): Partial<Record<K, T[]>> {
  const out: Partial<Record<K, T[]>> = Object.create(null);
  for (const item of items || []) {
    const key = getKey(item);
    const list = out[key];
    if (list) list.push(item);
    else out[key] = [item];
  }
  return out;
}

export function toggleListItem<T>(items: ReadonlyArray<T>, value: T): T[] {
  const list = items || [];
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function filterByCriteria<T extends Record<string, any>>(
  items: ReadonlyArray<T>,
  criteria?: Record<string, unknown>
): T[] {
  const list = items || [];
  if (!criteria) return [...list];
  const entries = Object.entries(criteria).filter(
    ([, val]) => val !== undefined && val !== null && val !== '' && val !== 'all'
  );
  if (entries.length === 0) return [...list];
  return list.filter((item) => entries.every(([k, val]) => String(item?.[k] ?? '') === String(val)));
}

export function retainValidIds(
  validIds: ReadonlyArray<string>,
  selectedIds: ReadonlyArray<string>
): string[] {
  const validSet = new Set(validIds || []);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of selectedIds || []) {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

/** Removes one chip value through the consumer callback unless the control is disabled. */
export function removeChipValue(disabled: boolean | undefined, onRemove: ((value: string) => void) | undefined, value: string): void {
  if (!disabled && typeof onRemove === 'function') onRemove(value);
}

export interface DialogStateOptions {
  id?: string;
  open?: boolean;
  role?: 'dialog' | 'alertdialog';
  showDescription?: boolean;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  preventClose?: boolean;
  onInteractOutside?: (event: any) => void;
  onEscapeKeyDown?: (event: any) => void;
  onClose?: () => void;
}

export function createDialogState(options: DialogStateOptions = {}) {
  const baseId = resolveId(options.id, 'dialog');
  const titleId = `${baseId}-title`, descriptionId = `${baseId}-description`, hasDesc = options.showDescription !== false;
  return {
    isOpen: options.open ?? false, titleId, descriptionId,
    getBackdropProps: () => ({
      'aria-hidden': 'true' as const,
      onClick: (event?: { defaultPrevented?: boolean }) => {
        if (options.preventClose || options.closeOnBackdropClick === false) return;
        options.onInteractOutside?.(event);
        if (event?.defaultPrevented) return;
        options.onClose?.();
      },
    }),
    getContentProps: (role: 'dialog' | 'alertdialog' = options.role ?? 'dialog') => ({
      role, 'aria-modal': 'true' as const, 'aria-labelledby': titleId, 'aria-describedby': hasDesc ? descriptionId : undefined,
      tabIndex: -1,
      onKeyDown: (event: { key?: string; defaultPrevented?: boolean; preventDefault?: () => void }) => {
        if (event?.key !== 'Escape' || options.preventClose || event.defaultPrevented || options.closeOnEscape === false) return;
        options.onEscapeKeyDown?.(event);
        if (event.defaultPrevented) return;
        options.onClose?.();
      },
    }),
    getTitleProps: () => ({ id: titleId }), getDescriptionProps: () => ({ id: descriptionId }),
  };
}

export function handleRovingFocus(
  event: { key: string; preventDefault?: () => void; currentTarget?: unknown },
  currentIndex: number, totalItems: number, onSelect: (index: number) => void
): void {
  const nextIndex = getNextRovingIndex(event?.key, currentIndex, totalItems);
  if (nextIndex < 0) return;
  event.preventDefault?.(); onSelect(nextIndex);
  const container = event?.currentTarget as { querySelectorAll?: (s: string) => unknown[] } | undefined;
  if (container && typeof container.querySelectorAll === 'function') {
    focusElementSafely(container.querySelectorAll('[role="tab"], button')[nextIndex]);
  }
}

export function handleGroupKeyDown(event: { key?: string; preventDefault?: () => void; currentTarget?: unknown; target?: unknown }): void {
  if (!event || !event.key) return;
  const container = event.currentTarget as { querySelectorAll?: (s: string) => unknown[] } | undefined;
  if (!container || typeof container.querySelectorAll !== 'function') return;
  const tabs = Array.from(container.querySelectorAll('[role="tab"]:not([disabled]):not([aria-disabled="true"])'));
  const items = tabs.length > 0 ? tabs : Array.from(container.querySelectorAll('button:not([disabled]):not([aria-disabled="true"])'));
  if (items.length === 0) return;
  const current = items.findIndex((el) => el === event.target || (el as { contains?: (n: unknown) => boolean }).contains?.(event.target));
  if (current < 0) return;
  const nextIdx = getNextRovingIndex(event.key, current, items.length);
  if (nextIdx < 0) return;
  event.preventDefault?.();
  const nextEl = items[nextIdx] as { focus?: () => void; click?: () => void; getAttribute?: (attr: string) => string | null };
  focusElementSafely(nextEl);
  if (typeof nextEl?.getAttribute === 'function' && nextEl.getAttribute('role') === 'tab') nextEl.click?.();
}

export interface TabsStateOptions<T extends { id: string }> { tabs: T[]; activeId?: string; onSelect?: (id: string) => void }

export function createTabsState<T extends { id: string }>(options: TabsStateOptions<T>) {
  const activeId = options.activeId || (options.tabs[0]?.id ?? '');
  return {
    activeId,
    getTabListProps: () => ({
      role: 'tablist' as const,
      onKeyDown: (event: { key: string; preventDefault?: () => void; currentTarget?: unknown }) => {
        const idx = Math.max(0, options.tabs.findIndex((t) => t.id === activeId));
        handleRovingFocus(event, idx, options.tabs.length, (next) => { if (options.tabs[next]) options.onSelect?.(options.tabs[next]!.id); });
      },
    }),
    getTabTriggerProps: (id: string) => ({
      role: 'tab' as const, id: `tab-${id}`, 'aria-selected': id === activeId, 'aria-controls': `panel-${id}`, tabIndex: id === activeId ? 0 : -1, onClick: () => options.onSelect?.(id),
    }),
    getTabPanelProps: (id: string) => ({
      role: 'tabpanel' as const, id: `panel-${id}`, 'aria-labelledby': `tab-${id}`, tabIndex: 0, hidden: id !== activeId,
    }),
  };
}

export type OverlayToastType = 'default' | 'info' | 'success' | 'warning' | 'error';

export interface OverlayToastEntry<TMeta = Record<string, unknown>> {
  id: string; open: boolean; type: OverlayToastType; title: string; description: string;
  actionText: string; timestamp: string; duration: number; placement: FloatingPlacement;
  showDescription: boolean; showAction: boolean; showClose: boolean; showTimestamp: boolean;
  meta?: TMeta; onAction?: () => void;
  onDismiss?: (entry: OverlayToastEntry<TMeta>) => void;
  onAutoClose?: (entry: OverlayToastEntry<TMeta>) => void;
}

export interface OverlayDialogState {
  id: string; open: boolean; role: 'dialog' | 'alertdialog'; size: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  heading: string; description: string;
  cancelLabel: string; confirmLabel: string; destructive: boolean;
  showDescription: boolean; showCloseButton: boolean; showFooter: boolean;
  closeOnBackdropClick: boolean; closeOnEscape: boolean; preventClose: boolean;
  loading: boolean;
}

export type OverlayUnsubscribe = (() => void) & { unsubscribe: () => void };
export type OverlayObserver<T> = ((value: T) => void) | { next?: (value: T) => void };

export interface OverlaySubscribableStore<T> {
  subscribe: (observerOrNext: OverlayObserver<T>) => OverlayUnsubscribe;
  subscribeChanges: (listener: (value: T) => void) => OverlayUnsubscribe;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
}

export interface OverlayControllerOptions {
  maxToasts?: number; defaultDuration?: number; defaultPlacement?: FloatingPlacement; defaultShowClose?: boolean;
  defaultTimestamp?: string | (() => string);
  initialToast?: Partial<OverlayToastEntry>; initialDialog?: Partial<OverlayDialogState>;
}

/** @internal */
export function createSubscribableChannel<T extends object>(initial: T, onAnyChange?: () => void) {
  let snapshot: T = Object.freeze(Array.isArray(initial) ? [...initial] : { ...initial }) as T;
  const listeners = new Set<(val: T) => void>();
  const subscribeChanges = (listener: (val: T) => void): OverlayUnsubscribe => {
    listeners.add(listener);
    const unsub = () => { listeners.delete(listener); };
    return Object.assign(unsub, { unsubscribe: unsub });
  };
  const subscribe = (observerOrNext: OverlayObserver<T>): OverlayUnsubscribe => {
    const fn = typeof observerOrNext === 'function' ? observerOrNext : (v: T) => observerOrNext?.next?.(v);
    fn(snapshot); return subscribeChanges(fn);
  };
  const obsKey = (typeof Symbol !== 'undefined' && (Symbol as any).observable) || '@@observable';
  const store: OverlaySubscribableStore<T> & Record<string, any> = {
    subscribe, subscribeChanges, getSnapshot: () => snapshot, getServerSnapshot: () => snapshot, '@@observable': () => store, [obsKey]: () => store,
  };
  return {
    store, getSnapshot: () => snapshot, clear: () => listeners.clear(),
    setSnapshot: (next: T) => { snapshot = Object.freeze(Array.isArray(next) ? [...next] : { ...next }) as T; listeners.forEach((fn) => fn(snapshot)); onAnyChange?.(); },
  };
}

function normalizeToastEntry<TMeta = Record<string, unknown>>(
  patch: Partial<OverlayToastEntry<TMeta>>, fallbackId: string, defaultDuration: number, defaultPlacement: FloatingPlacement, defaultShowClose = false, defaultTimestamp = ''
): OverlayToastEntry<TMeta> {
  const description = patch.description ?? '', timestamp = patch.timestamp ?? defaultTimestamp;
  return {
    id: patch.id || fallbackId, open: patch.open ?? true, type: patch.type || 'info', title: patch.title ?? '',
    description, actionText: patch.actionText ?? 'Dismiss', timestamp,
    duration: patch.duration !== undefined ? Math.max(0, patch.duration) : defaultDuration,
    placement: parseFloatingPlacement(patch.placement, defaultPlacement).placement,
    showDescription: patch.showDescription ?? Boolean(description), showAction: patch.showAction ?? Boolean(patch.onAction),
    showClose: patch.showClose ?? defaultShowClose, showTimestamp: patch.showTimestamp ?? Boolean(timestamp),
    meta: patch.meta, onAction: patch.onAction, onDismiss: patch.onDismiss, onAutoClose: patch.onAutoClose,
  };
}

function normalizeDialogState(patch: Partial<OverlayDialogState>, cur?: OverlayDialogState): OverlayDialogState {
  const description = patch.description ?? cur?.description ?? '';
  return {
    id: patch.id ?? cur?.id ?? 'dialog', open: patch.open ?? cur?.open ?? false,
    role: patch.role ?? cur?.role ?? 'dialog', size: patch.size ?? cur?.size ?? 'md',
    heading: patch.heading ?? cur?.heading ?? '', description,
    cancelLabel: patch.cancelLabel ?? cur?.cancelLabel ?? 'Cancel', confirmLabel: patch.confirmLabel ?? cur?.confirmLabel ?? 'Continue',
    destructive: patch.destructive ?? cur?.destructive ?? false, showDescription: patch.showDescription ?? (cur ? Boolean(description) : true),
    showCloseButton: patch.showCloseButton ?? cur?.showCloseButton ?? true, showFooter: patch.showFooter ?? cur?.showFooter ?? true,
    closeOnBackdropClick: patch.closeOnBackdropClick ?? cur?.closeOnBackdropClick ?? true,
    closeOnEscape: patch.closeOnEscape ?? cur?.closeOnEscape ?? true,
    preventClose: patch.preventClose ?? cur?.preventClose ?? false,
    loading: patch.loading ?? false,
  };
}

export function createOverlayController(options: OverlayControllerOptions = {}) {
  const maxToasts = Math.max(1, options.maxToasts ?? 20);
  const defaultDuration = options.defaultDuration !== undefined ? Math.max(0, options.defaultDuration) : 4000;
  let defaultPlacement: FloatingPlacement = parseFloatingPlacement(options.defaultPlacement, 'top-right').placement;
  const globalListeners = new Set<() => void>();
  let cachedGlobalSnapshot: { toast: OverlayToastEntry; dialog: OverlayDialogState; queue: readonly OverlayToastEntry[] } | null = null;
  const invalidateGlobal = () => { cachedGlobalSnapshot = null; };
  const notifyGlobal = () => { invalidateGlobal(); globalListeners.forEach((fn) => fn()); };
  const resolveDefaultTimestamp = () =>
    typeof options.defaultTimestamp === 'function' ? options.defaultTimestamp() : (options.defaultTimestamp ?? '');
  let seq = 0, globallyPaused = false;
  interface ToastTimerRecord { timer: ReturnType<typeof setTimeout> | null; startedAt: number; remainingMs: number; paused: boolean }
  const timers = new Map<string, ToastTimerRecord>();

  const defaultShowClose = Boolean(options.defaultShowClose);
  const initialToast = normalizeToastEntry({ open: false, ...options.initialToast }, 'toast-0', defaultDuration, defaultPlacement, defaultShowClose, resolveDefaultTimestamp());
  let queue: OverlayToastEntry[] = initialToast.open ? [initialToast] : [];
  const toastChan = createSubscribableChannel<OverlayToastEntry>(initialToast, notifyGlobal);
  const queueChan = createSubscribableChannel<readonly OverlayToastEntry[]>(queue, invalidateGlobal);
  const dialogChan = createSubscribableChannel<OverlayDialogState>(normalizeDialogState(options.initialDialog || {}), notifyGlobal);
  let dialogCbs: { onConfirm?: () => void | Promise<void>; onCancel?: () => void; resolve?: (ok: boolean) => void } = {};

  const clearEntryTimer = (id: string) => {
    const rec = timers.get(id);
    if (rec?.timer) clearTimeout(rec.timer);
    timers.delete(id);
  };
  const clearAllTimers = () => {
    timers.forEach((rec) => { if (rec.timer) clearTimeout(rec.timer); });
    timers.clear();
  };
  const scheduleEntryTimer = (id: string, ms: number) => {
    clearEntryTimer(id);
    if (ms <= 0) return;
    if (globallyPaused) {
      timers.set(id, { timer: null, startedAt: 0, remainingMs: ms, paused: true });
      return;
    }
    const startedAt = Date.now();
    const t = setTimeout(() => dismissToast(id, 'auto'), ms);
    timers.set(id, { timer: t, startedAt, remainingMs: ms, paused: false });
  };
  const syncToastSnapshot = () => {
    const cur = toastChan.getSnapshot();
    queueChan.setSnapshot([...queue]);
    if (queue.length > 0) {
      toastChan.setSnapshot({ ...queue[0]! });
    } else if (cur.open) {
      toastChan.setSnapshot({ ...cur, open: false });
    } else {
      notifyGlobal();
    }
  };
  const dismissToast = (id?: string, reason: 'manual' | 'auto' = 'manual') => {
    const cur = toastChan.getSnapshot();
    if (!cur.open && queue.length === 0) return;
    const targetId = id || queue[0]?.id || cur.id;
    const removed = targetId ? queue.find((item) => item.id === targetId) : undefined;
    if (targetId) clearEntryTimer(targetId);
    const prevLen = queue.length;
    queue = id ? queue.filter((item) => item.id !== id) : queue.slice(1);
    if (queue.length === prevLen && id && cur.id !== id) return;
    syncToastSnapshot();
    if (removed) {
      if (reason === 'auto') removed.onAutoClose?.(removed);
      else removed.onDismiss?.(removed);
    }
  };
  if (initialToast.open && initialToast.duration > 0) scheduleEntryTimer(initialToast.id, initialToast.duration);
  const notify = (patch: Partial<OverlayToastEntry>) => {
    const existing = patch.id ? queue.find((t) => t.id === patch.id) : undefined;
    const entry = normalizeToastEntry(existing ? { ...existing, ...patch, open: patch.open ?? true } : patch, `toast-${++seq}`, defaultDuration, defaultPlacement, defaultShowClose, resolveDefaultTimestamp());
    const nextQueue = [entry, ...queue.filter((t) => t.id !== entry.id)];
    if (nextQueue.length > maxToasts) {
      for (const evicted of nextQueue.slice(maxToasts)) clearEntryTimer(evicted.id);
    }
    queue = nextQueue.slice(0, maxToasts);
    scheduleEntryTimer(entry.id, entry.duration);
    queueChan.setSnapshot([...queue]);
    toastChan.setSnapshot(entry);
    return toastChan.getSnapshot();
  };
  const openDialog = (patch: Partial<OverlayDialogState> & { onConfirm?: () => void | Promise<void>; onCancel?: () => void } = {}) => {
    dialogCbs.resolve?.(false); dialogCbs = { onConfirm: patch.onConfirm, onCancel: patch.onCancel };
    dialogChan.setSnapshot(normalizeDialogState({ ...patch, open: true, loading: false }, dialogChan.getSnapshot()));
    return dialogChan.getSnapshot();
  };
  const closeDialog = () => {
    const cur = dialogChan.getSnapshot(); if (!cur.open) return;
    const { onCancel, resolve } = dialogCbs; dialogCbs = {};
    dialogChan.setSnapshot({ ...cur, open: false, loading: false }); resolve?.(false); onCancel?.();
  };
  const confirmDialog = async (): Promise<boolean> => {
    const cur = dialogChan.getSnapshot(); if (!cur.open || cur.loading) return false;
    const { onConfirm, resolve } = dialogCbs;
    try {
      const res = onConfirm?.();
      if (res && typeof (res as Promise<void>).then === 'function') { dialogChan.setSnapshot({ ...cur, loading: true }); await res; }
      dialogCbs = {}; dialogChan.setSnapshot({ ...dialogChan.getSnapshot(), open: false, loading: false }); resolve?.(true); return true;
    } catch { dialogChan.setSnapshot({ ...dialogChan.getSnapshot(), loading: false }); return false; }
  };
  const pauseSingle = (id: string) => {
    const rec = timers.get(id);
    if (!rec || rec.paused || !rec.timer) return;
    clearTimeout(rec.timer);
    rec.timer = null;
    rec.remainingMs = Math.max(1, rec.remainingMs - (Date.now() - rec.startedAt));
    rec.paused = true;
  };
  const resumeSingle = (id: string) => {
    const rec = timers.get(id);
    if (!rec || !rec.paused || globallyPaused) return;
    if (!queue.some((t) => t.id === id)) { timers.delete(id); return; }
    rec.paused = false;
    rec.startedAt = Date.now();
    rec.timer = setTimeout(() => dismissToast(id, 'auto'), rec.remainingMs);
  };

  return {
    toastStore: toastChan.store, toastQueueStore: queueChan.store, dialogStore: dialogChan.store,
    getToastSnapshot: toastChan.getSnapshot, getToastQueueSnapshot: queueChan.getSnapshot, getDialogSnapshot: dialogChan.getSnapshot, getToastQueue: () => [...queue],
    getToastPlacement: () => defaultPlacement,
    setToastPlacement: (nextPlacement: FloatingPlacement, moveActive = true) => {
      defaultPlacement = parseFloatingPlacement(nextPlacement, defaultPlacement).placement;
      if (moveActive && queue.length > 0) { queue = queue.map((t) => ({ ...t, placement: defaultPlacement })); queueChan.setSnapshot([...queue]); toastChan.setSnapshot({ ...queue[0]! }); }
      else notifyGlobal();
      return defaultPlacement;
    },
    dismissAllToasts: () => { clearAllTimers(); globallyPaused = false; queue = []; queueChan.setSnapshot([]); const cur = toastChan.getSnapshot(); if (cur.open) toastChan.setSnapshot({ ...cur, open: false }); else notifyGlobal(); },
    getState: () => ({ toast: toastChan.getSnapshot(), dialog: dialogChan.getSnapshot(), queue: [...queue] }),
    getSnapshot: () => (cachedGlobalSnapshot ??= Object.freeze({ toast: toastChan.getSnapshot(), dialog: dialogChan.getSnapshot(), queue: queueChan.getSnapshot() })),
    subscribeToast: (fn: (s: OverlayToastEntry) => void) => toastChan.store.subscribeChanges(fn),
    subscribeToastQueue: (fn: (q: readonly OverlayToastEntry[]) => void) => queueChan.store.subscribeChanges(fn),
    subscribeDialog: (fn: (s: OverlayDialogState) => void) => dialogChan.store.subscribeChanges(fn),
    subscribe: (fn: () => void) => { globalListeners.add(fn); return () => { globalListeners.delete(fn); }; },
    notify, dismissToast, openDialog, closeDialog, confirmDialog,
    info: (title: string, opts?: Partial<OverlayToastEntry>) => notify({ ...opts, type: 'info', title }),
    success: (title: string, opts?: Partial<OverlayToastEntry>) => notify({ ...opts, type: 'success', title }),
    warning: (title: string, opts?: Partial<OverlayToastEntry>) => notify({ ...opts, type: 'warning', title }),
    error: (title: string, opts?: Partial<OverlayToastEntry>) => notify({ ...opts, type: 'error', title }),
    loading: (title: string, opts?: Partial<OverlayToastEntry>) => notify({ duration: 0, ...opts, type: 'info', title }),
    promise: async <R>(p: Promise<R> | (() => Promise<R>), m: { id?: string; loading: string; success: string | ((d: R) => string); error?: string | ((e: unknown) => string); description?: string; placement?: FloatingPlacement; meta?: Record<string, unknown> }) => {
      const id = m.id || `toast-promise-${++seq}`;
      notify({ id, type: 'info', title: m.loading, description: m.description ?? '', duration: 0, placement: m.placement, meta: m.meta });
      try { const d = await (typeof p === 'function' ? p() : p); notify({ id, type: 'success', title: typeof m.success === 'function' ? m.success(d) : m.success, duration: defaultDuration, placement: m.placement, meta: m.meta }); return d; }
      catch (e) { notify({ id, type: 'error', title: typeof m.error === 'function' ? m.error(e) : (m.error || (e as Error)?.message || 'Operation failed'), duration: defaultDuration, placement: m.placement, meta: m.meta }); throw e; }
    },
    pauseToast: (id?: string) => {
      if (id) { pauseSingle(id); return; }
      globallyPaused = true;
      for (const tid of timers.keys()) pauseSingle(tid);
    },
    resumeToast: (id?: string) => {
      if (id) { resumeSingle(id); return; }
      globallyPaused = false;
      for (const tid of Array.from(timers.keys())) resumeSingle(tid);
    },
    triggerToastAction: (id?: string) => {
      const target = id ? queue.find((t) => t.id === id) : toastChan.getSnapshot();
      if (!target) return;
      target.onAction?.();
      dismissToast(target.id);
    },
    confirm: (patch: Partial<OverlayDialogState> = {}) => new Promise<boolean>((resolve) => {
      openDialog({ role: 'alertdialog', closeOnBackdropClick: false, showFooter: true, ...patch });
      dialogCbs.resolve = resolve;
    }),
    bindToast: (overrides?: Partial<OverlayToastEntry>) => {
      const s = toastChan.getSnapshot();
      return { id: s.id, placement: s.placement, open: s.open, type: s.type, title: s.title, description: s.description, showDescription: s.showDescription, actionText: s.actionText, showAction: s.showAction, showClose: s.showClose, timestamp: s.timestamp, showTimestamp: s.showTimestamp, duration: 0, ...overrides, __store: toastChan.store, __overrides: overrides, onClose: () => dismissToast(toastChan.getSnapshot().id), onAction: () => { const cur = toastChan.getSnapshot(); cur.onAction?.(); dismissToast(cur.id); } };
    },
    bindDialog: (overrides?: Partial<OverlayDialogState>) => {
      const s = dialogChan.getSnapshot();
      const preventClose = Boolean(s.preventClose || s.loading);
      return {
        id: s.id, open: s.open, role: s.role, size: s.size, heading: s.heading, description: s.description,
        showDescription: s.showDescription, showCloseButton: s.showCloseButton, showFooter: s.showFooter,
        cancelLabel: s.cancelLabel, confirmLabel: s.confirmLabel, destructive: s.destructive,
        closeOnBackdropClick: s.closeOnBackdropClick, closeOnEscape: s.closeOnEscape, preventClose,
        ...overrides, __store: dialogChan.store, __overrides: overrides,
        onCancel: () => { const cur = dialogChan.getSnapshot(); if (cur.loading || cur.preventClose) return; closeDialog(); },
        onClose: () => { const cur = dialogChan.getSnapshot(); if (cur.loading || cur.preventClose) return; closeDialog(); },
        onConfirm: () => { void confirmDialog(); },
      };
    },
    dispose: () => { clearAllTimers(); globallyPaused = false; dialogCbs.resolve?.(false); dialogCbs = {}; queue = []; toastChan.clear(); queueChan.clear(); dialogChan.clear(); globalListeners.clear(); },
  };
}

export type OverlayControllerHandle = ReturnType<typeof createOverlayController>;

export function createTooltipState(options: { id?: string } = {}) {
  const id = resolveId(options.id, 'tooltip');
  return { id, getTriggerProps: () => ({ 'aria-describedby': id }), getContentProps: () => ({ role: 'tooltip' as const, id }) };
}

interface TooltipFocusTarget {
  getAttribute?: (name: string) => string | null;
  setAttribute?: (name: string, value: string) => void;
  removeAttribute?: (name: string) => void;
  querySelector?: (selector: string) => TooltipFocusTarget | null;
}

function resolveTooltipId(currentTarget: unknown, id?: string): string {
  const domId = (currentTarget as TooltipFocusTarget | null | undefined)?.querySelector?.('[role="tooltip"]')?.getAttribute?.('id');
  return domId && domId.trim() !== '' ? domId.trim() : resolveId(id, 'tooltip');
}

const TOOLTIP_FLOATING_OPT = { floatingSelector: '[role="tooltip"][data-floating]' } as const;

export function handleTooltipFocus(
  event: { type?: string; target?: unknown; currentTarget?: unknown } | null | undefined,
  id?: string
): void {
  const isPointer = event?.type === 'mouseenter' || event?.type === 'mouseover';
  if (event?.currentTarget) {
    setFloatingTriggerState(event.currentTarget, isPointer ? { hovered: true } : { focused: true }, TOOLTIP_FLOATING_OPT);
  }
  if (isPointer) return;
  const tooltipId = resolveTooltipId(event?.currentTarget, id);
  const target = (event?.target ?? event?.currentTarget) as TooltipFocusTarget | null | undefined;
  if (!target || typeof target.setAttribute !== 'function') return;
  const existing = typeof target.getAttribute === 'function' ? (target.getAttribute('aria-describedby') || '').trim() : '';
  const tokens = existing ? existing.split(/\s+/).filter(Boolean) : [];
  if (!tokens.includes(tooltipId)) {
    tokens.push(tooltipId);
    target.setAttribute('aria-describedby', tokens.join(' '));
  }
}

export function handleTooltipLeave(
  event: { currentTarget?: unknown } | null | undefined,
  dismissed?: boolean,
  onDismissChange?: (dismissed: boolean) => void
): void {
  if (event?.currentTarget) setFloatingTriggerState(event.currentTarget, { hovered: false });
  if (dismissed && typeof onDismissChange === 'function') onDismissChange(false);
}

export function handleTooltipBlur(
  event: { target?: unknown; currentTarget?: unknown } | null | undefined,
  id?: string,
  focusable?: boolean,
  dismissed?: boolean,
  onDismissChange?: (dismissed: boolean) => void
): true {
  if (event?.currentTarget) setFloatingTriggerState(event.currentTarget, { focused: false });
  const tooltipId = resolveTooltipId(event?.currentTarget, id);
  const target = (event?.target ?? event?.currentTarget) as TooltipFocusTarget | null | undefined;
  const isFocusableWrapper =
    (focusable ?? target?.getAttribute?.('tabindex') === '0') && target === event?.currentTarget;
  if (target && !isFocusableWrapper) {
    const existing = typeof target.getAttribute === 'function' ? (target.getAttribute('aria-describedby') || '').trim() : '';
    if (existing) {
      const next = existing.split(/\s+/).filter((t) => Boolean(t) && t !== tooltipId);
      if (next.length > 0) target.setAttribute?.('aria-describedby', next.join(' '));
      else target.removeAttribute?.('aria-describedby');
    } else {
      target.removeAttribute?.('aria-describedby');
    }
  }
  if (dismissed && typeof onDismissChange === 'function') onDismissChange(false);
  return true;
}

export function getTooltipPositionClasses(position: string = 'top', align: string = 'center'): string {
  const pos = position || 'top';
  const al = align || 'center';

  if (pos === 'top') {
    if (al === 'start') return 'kd:bottom-full kd:left-0 kd:mb-1.5 kd:flex-col kd:items-start';
    if (al === 'end') return 'kd:bottom-full kd:right-0 kd:mb-1.5 kd:flex-col kd:items-end';
    return 'kd:bottom-full kd:left-1/2 kd:mb-1.5 kd:-translate-x-1/2 kd:flex-col kd:items-center';
  }
  if (pos === 'bottom') {
    if (al === 'start') return 'kd:top-full kd:left-0 kd:mt-1.5 kd:flex-col-reverse kd:items-start';
    if (al === 'end') return 'kd:top-full kd:right-0 kd:mt-1.5 kd:flex-col-reverse kd:items-end';
    return 'kd:top-full kd:left-1/2 kd:mt-1.5 kd:-translate-x-1/2 kd:flex-col-reverse kd:items-center';
  }
  if (pos === 'left') {
    if (al === 'start') return 'kd:right-full kd:top-0 kd:mr-1.5 kd:flex-row kd:items-start';
    if (al === 'end') return 'kd:right-full kd:bottom-0 kd:mr-1.5 kd:flex-row kd:items-end';
    return 'kd:right-full kd:top-1/2 kd:mr-1.5 kd:-translate-y-1/2 kd:flex-row kd:items-center';
  }
  if (pos === 'right') {
    if (al === 'start') return 'kd:left-full kd:top-0 kd:ml-1.5 kd:flex-row-reverse kd:items-start';
    if (al === 'end') return 'kd:left-full kd:bottom-0 kd:ml-1.5 kd:flex-row-reverse kd:items-end';
    return 'kd:left-full kd:top-1/2 kd:ml-1.5 kd:-translate-y-1/2 kd:flex-row-reverse kd:items-center';
  }
  return 'kd:bottom-full kd:left-1/2 kd:mb-1.5 kd:-translate-x-1/2 kd:flex-col kd:items-center';
}

/** Floating placement (`top`, `top-start`, …) for a tooltip's position + align. */
export function getTooltipPlacement(position: string = 'top', align: string = 'center'): string {
  const pos = ['top', 'bottom', 'left', 'right'].includes(position) ? position : 'top';
  return align === 'start' || align === 'end' ? `${pos}-${align}` : pos;
}

export function getTooltipDotClasses(position: string = 'top', align: string = 'center'): string {
  const pos = position || 'top';
  const al = align || 'center';

  if (al === 'start') {
    const base = pos === 'left' || pos === 'right' ? 'kd:mt-2' : 'kd:ml-2';
    return `${base} kd:group-data-[side=top]/tip:ml-2 kd:group-data-[side=top]/tip:mt-0 kd:group-data-[side=bottom]/tip:ml-2 kd:group-data-[side=bottom]/tip:mt-0 kd:group-data-[side=left]/tip:ml-0 kd:group-data-[side=left]/tip:mt-2 kd:group-data-[side=right]/tip:ml-0 kd:group-data-[side=right]/tip:mt-2`;
  }
  if (al === 'end') {
    const base = pos === 'left' || pos === 'right' ? 'kd:mb-2' : 'kd:mr-2';
    return `${base} kd:group-data-[side=top]/tip:mr-2 kd:group-data-[side=top]/tip:mb-0 kd:group-data-[side=bottom]/tip:mr-2 kd:group-data-[side=bottom]/tip:mb-0 kd:group-data-[side=left]/tip:mr-0 kd:group-data-[side=left]/tip:mb-2 kd:group-data-[side=right]/tip:mr-0 kd:group-data-[side=right]/tip:mb-2`;
  }
  return '';
}

export interface TooltipControllerOptions {
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
}

export interface TooltipSnapshot<T = unknown> {
  open: boolean;
  anchor: unknown | null;
  text: string;
  data: T | null;
  position: 'top' | 'bottom' | 'left' | 'right';
  align: 'start' | 'center' | 'end';
}

export interface ChartPointHoverEvent<T = unknown> {
  anchor: unknown;
  text?: string;
  label?: string;
  items?: readonly unknown[];
  data?: T;
}

export function createTooltipController<T = unknown>(options: TooltipControllerOptions = {}) {
  const defaultPosition = options.position ?? 'top';
  const defaultAlign = options.align ?? 'center';
  const channel = createSubscribableChannel<TooltipSnapshot<T>>({
    open: false,
    anchor: null,
    text: '',
    data: null,
    position: defaultPosition,
    align: defaultAlign,
  });

  const show = (anchor: unknown, data: T, overrides?: Partial<TooltipControllerOptions> & { text?: string }) => {
    const prev = channel.getSnapshot();
    const fallbackText =
      typeof overrides?.text === 'string'
        ? overrides.text
        : typeof data === 'string'
          ? data
          : typeof (data as unknown as { tooltipText?: unknown } | null)?.tooltipText === 'string'
            ? ((data as unknown as { tooltipText: string }).tooltipText)
            : '';
    channel.setSnapshot({
      open: true,
      anchor: anchor ?? null,
      text: fallbackText,
      data,
      position: overrides?.position ?? prev.position,
      align: overrides?.align ?? prev.align,
    });
  };

  const hide = () => {
    const prev = channel.getSnapshot();
    if (!prev.open) return;
    channel.setSnapshot({ ...prev, open: false });
  };

  const handlePointHover = (event: ChartPointHoverEvent<any> | null | undefined) => {
    const rawAnchor = event?.anchor as { querySelector?: (s: string) => unknown } | null | undefined;
    const pointAnchor = (typeof rawAnchor?.querySelector === 'function' && rawAnchor.querySelector('[data-floating-anchor]')) || event?.anchor;
    if (pointAnchor) {
      const payload = (event?.data !== undefined ? event.data : event) as unknown as T;
      const itemSummary = Array.isArray(event?.items)
        ? (event.items as Array<{ name?: string; displayValue?: string }>)
            .map((it) => `${it?.name ? `${it.name}: ` : ''}${it?.displayValue ?? ''}`)
            .filter(Boolean)
            .join(' • ')
        : '';
      const computedText =
        event?.text ||
        (event?.label && itemSummary ? `${event.label} — ${itemSummary}` : event?.label || itemSummary || '');
      show(pointAnchor, payload, { text: computedText });
    } else {
      hide();
    }
  };

  return {
    store: channel.store,
    subscribe: channel.store.subscribe,
    subscribeChanges: channel.store.subscribeChanges,
    getSnapshot: channel.store.getSnapshot,
    getServerSnapshot: channel.store.getServerSnapshot,
    show,
    hide,
    handlePointHover,
    bindChart: () => ({ onPointHover: handlePointHover }),
    bindTrigger: (data: T, overrides?: Partial<TooltipControllerOptions> & { text?: string }) => ({
      onMouseEnter: (event: { currentTarget?: unknown } | null | undefined) => show(event?.currentTarget ?? null, data, overrides),
      onFocus: (event: { currentTarget?: unknown } | null | undefined) => show(event?.currentTarget ?? null, data, overrides),
      onMouseLeave: () => hide(),
      onBlur: () => hide(),
    }),
    bindTooltip: (overrides?: Record<string, unknown>) => {
      const snap = channel.getSnapshot();
      return {
        open: snap.open,
        anchor: snap.anchor,
        ...(snap.text ? { text: snap.text } : {}),
        position: (overrides?.position as TooltipControllerOptions['position']) ?? snap.position,
        align: (overrides?.align as TooltipControllerOptions['align']) ?? snap.align,
        __store: channel.store,
        __overrides: overrides,
        onOpenChange: (open: boolean) => { if (!open) hide(); },
      };
    },
  };
}

export function formatToasterCount(label: string | ((count: number) => string) | undefined, count: number): string {
  if (typeof label === 'function') return label(count);
  if (typeof label === 'string' && label.trim() !== '') return label;
  return `${count} notifications`;
}

export interface ToastHostControllerOptions {
  exitDurationMs?: number;
  maxExpandedViewportPx?: number;
  gapPx?: number;
  visibleToasts?: number;
  expand?: boolean;
}

export function createToastHostController(
  controller: ReturnType<typeof createOverlayController>,
  options: ToastHostControllerOptions = {}
) {
  let exitDurationMs = Math.max(0, options.exitDurationMs ?? 260);
  let maxExpandedViewportPx = options.maxExpandedViewportPx;
  let gapPx = options.gapPx;
  let visibleToasts = options.visibleToasts ?? 3;
  let forceExpanded = Boolean(options.expand);
  let displayQueue: OverlayToastEntry[] = [...controller.getToastQueueSnapshot()];
  const hoveredByPlacement: Record<string, boolean> = {};
  const focusedByPlacement: Record<string, boolean> = {};
  const dragLockedByPlacement: Record<string, boolean> = {};
  let isAnyDragging = false;
  const heights: Record<string, number> = {};
  const dismissingMap: Record<string, boolean> = {};
  const dismissDirections: Record<string, SwipeDirection> = {};
  const dismissingOffsets: Record<string, number> = {};
  const enteringMap: Record<string, boolean> = {};
  const dismissTimers = new Map<string, ReturnType<typeof setTimeout>>();
  const enterHandles = new Set<{ kind: 'raf' | 'timer'; id: number | ReturnType<typeof setTimeout> }>();
  const listeners = new Set<(regions: FloatingRegion<OverlayToastEntry>[]) => void>();
  let regions: FloatingRegion<OverlayToastEntry>[] = [];

  const combinedHovered = (): Record<string, boolean> => {
    const map: Record<string, boolean> = {};
    for (const key of Object.keys(hoveredByPlacement)) if (hoveredByPlacement[key]) map[key] = true;
    for (const key of Object.keys(focusedByPlacement)) if (focusedByPlacement[key]) map[key] = true;
    for (const key of Object.keys(dragLockedByPlacement)) if (dragLockedByPlacement[key]) map[key] = true;
    return map;
  };

  const syncPauseState = () => {
    const anyActive = isAnyDragging || Object.values(hoveredByPlacement).some(Boolean) || Object.values(focusedByPlacement).some(Boolean);
    if (anyActive) controller.pauseToast();
    else controller.resumeToast();
  };

  let activeDragCount = 0;
  const setDragging = (dragging: boolean) => {
    const prev = activeDragCount > 0;
    activeDragCount = dragging ? activeDragCount + 1 : Math.max(0, activeDragCount - 1);
    const next = activeDragCount > 0;
    if (prev === next) return;
    isAnyDragging = next;
    if (next) {
      for (const r of regions) if (r.expanded) dragLockedByPlacement[r.placement] = true;
      syncPauseState();
    } else {
      for (const key of Object.keys(dragLockedByPlacement)) delete dragLockedByPlacement[key];
      syncPauseState();
      recompute();
    }
  };

  const recompute = () => {
    const activeByPlacement = new Set<string>();
    for (const item of displayQueue) {
      if (!dismissingMap[item.id]) activeByPlacement.add(item.placement || 'top-right');
    }
    let cleared = false;
    for (const key of Object.keys(hoveredByPlacement)) {
      if (hoveredByPlacement[key] && !activeByPlacement.has(key)) { delete hoveredByPlacement[key]; cleared = true; }
    }
    for (const key of Object.keys(focusedByPlacement)) {
      if (focusedByPlacement[key] && !activeByPlacement.has(key)) { delete focusedByPlacement[key]; cleared = true; }
    }
    for (const key of Object.keys(dragLockedByPlacement)) {
      if (dragLockedByPlacement[key] && !activeByPlacement.has(key)) { delete dragLockedByPlacement[key]; cleared = true; }
    }
    if (cleared) syncPauseState();
    regions = buildFloatingRegions({
      items: displayQueue,
      dismissingMap,
      dismissDirections,
      enteringMap,
      hoveredByPlacement: combinedHovered(),
      heights,
      dismissingOffsets,
      maxExpandedViewportPx,
      gapPx,
      visibleToasts,
      forceExpanded,
    });
    listeners.forEach((fn) => fn(regions));
  };

  const pruneHeights = () => {
    const activeIds = new Set(displayQueue.map((item) => item.id));
    Object.keys(heights).forEach((id) => {
      if (!activeIds.has(id)) delete heights[id];
    });
  };

  const clearDismissTimer = (id: string) => {
    const t = dismissTimers.get(id);
    if (t) clearTimeout(t);
    dismissTimers.delete(id);
  };

  const startExit = (id: string, direction?: SwipeDirection | null) => {
    if (dismissingMap[id]) return;
    const card = regions.flatMap((r) => r.cards).find((c) => c.entry.id === id);
    dismissingOffsets[id] = card?.offsetY ?? 0;
    dismissingMap[id] = true;
    if (direction) dismissDirections[id] = direction;
    clearDismissTimer(id);
    recompute();
    const timer = setTimeout(() => {
      displayQueue = displayQueue.filter((x) => x.id !== id);
      delete dismissingMap[id];
      delete dismissDirections[id];
      delete dismissingOffsets[id];
      dismissTimers.delete(id);
      pruneHeights();
      recompute();
    }, exitDurationMs);
    dismissTimers.set(id, timer);
  };

  const scheduleEnterClear = (newIds: string[]) => {
    const clear = () => {
      let changed = false;
      newIds.forEach((id) => {
        if (enteringMap[id]) { delete enteringMap[id]; changed = true; }
      });
      if (changed) recompute();
    };
    const raf = (globalThis as { requestAnimationFrame?: (cb: () => void) => number }).requestAnimationFrame;
    if (typeof raf === 'function') {
      const id = raf(() => { enterHandles.delete(handle); clear(); });
      const handle = { kind: 'raf' as const, id };
      enterHandles.add(handle);
    } else {
      const id = setTimeout(() => { enterHandles.delete(handle); clear(); }, 0);
      const handle = { kind: 'timer' as const, id };
      enterHandles.add(handle);
    }
  };

  const handleQueueUpdate = (nextQueue: readonly OverlayToastEntry[]) => {
    const incoming = Array.isArray(nextQueue) ? nextQueue : [];
    const incomingIds = new Set(incoming.map((t) => t.id));
    displayQueue.forEach((item) => {
      if (!incomingIds.has(item.id) && !dismissingMap[item.id]) startExit(item.id);
    });
    const newIds: string[] = [];
    const updated: OverlayToastEntry[] = [];
    incoming.forEach((newItem) => {
      const existing = displayQueue.find((x) => x.id === newItem.id);
      if (existing) {
        if (dismissingMap[newItem.id]) {
          clearDismissTimer(newItem.id);
          delete dismissingMap[newItem.id];
          delete dismissDirections[newItem.id];
          delete dismissingOffsets[newItem.id];
        }
        updated.push({ ...existing, ...newItem });
      } else {
        updated.push({ ...newItem });
        newIds.push(newItem.id);
        enteringMap[newItem.id] = true;
      }
    });
    displayQueue.forEach((item) => {
      if (dismissingMap[item.id] && !incomingIds.has(item.id)) updated.push(item);
    });
    displayQueue = updated;
    pruneHeights();
    recompute();
    if (newIds.length > 0) scheduleEnterClear(newIds);
  };

  const unsubQueue = controller.subscribeToastQueue(handleQueueUpdate);
  recompute();

  return {
    subscribe: (listener: (next: FloatingRegion<OverlayToastEntry>[]) => void) => {
      listeners.add(listener);
      listener(regions);
      return () => { listeners.delete(listener); };
    },
    getRegions: () => regions,
    setOptions: (next: ToastHostControllerOptions) => {
      let changed = false;
      if (next.exitDurationMs !== undefined) exitDurationMs = Math.max(0, next.exitDurationMs);
      if (next.maxExpandedViewportPx !== undefined && next.maxExpandedViewportPx !== maxExpandedViewportPx) {
        maxExpandedViewportPx = next.maxExpandedViewportPx; changed = true;
      }
      if (next.gapPx !== undefined && next.gapPx !== gapPx) { gapPx = next.gapPx; changed = true; }
      if (next.visibleToasts !== undefined && next.visibleToasts !== visibleToasts) { visibleToasts = next.visibleToasts; changed = true; }
      if (next.expand !== undefined && Boolean(next.expand) !== forceExpanded) { forceExpanded = Boolean(next.expand); changed = true; }
      if (changed) recompute();
    },
    setHovered: (placement: string, hovered: boolean) => {
      if (Boolean(hoveredByPlacement[placement]) === hovered) return;
      hoveredByPlacement[placement] = hovered;
      syncPauseState();
      recompute();
    },
    setFocused: (placement: string, focused: boolean) => {
      if (Boolean(focusedByPlacement[placement]) === focused) return;
      focusedByPlacement[placement] = focused;
      syncPauseState();
      recompute();
    },
    collapseAll: () => {
      let changed = false;
      for (const key of Object.keys(hoveredByPlacement)) {
        if (hoveredByPlacement[key]) { delete hoveredByPlacement[key]; changed = true; }
      }
      for (const key of Object.keys(focusedByPlacement)) {
        if (focusedByPlacement[key]) { delete focusedByPlacement[key]; changed = true; }
      }
      if (changed) {
        syncPauseState();
        recompute();
      }
    },
    setCardHeight: (id: string, height: number) => {
      if (id && height > 0 && heights[id] !== height) {
        heights[id] = height;
        recompute();
      }
    },
    setDragging,
    dismiss: (id: string, direction?: SwipeDirection | null) => {
      if (dismissingMap[id]) return;
      startExit(id, direction ?? null);
      controller.dismissToast(id);
    },
    dismissAll: () => {
      for (const key of Object.keys(hoveredByPlacement)) delete hoveredByPlacement[key];
      for (const key of Object.keys(focusedByPlacement)) delete focusedByPlacement[key];
      for (const key of Object.keys(dragLockedByPlacement)) delete dragLockedByPlacement[key];
      controller.dismissAllToasts();
    },
    triggerAction: (id: string) => { controller.triggerToastAction(id); },
    destroy: () => {
      unsubQueue();
      dismissTimers.forEach((t) => clearTimeout(t));
      dismissTimers.clear();
      const caf = (globalThis as { cancelAnimationFrame?: (id: number) => void }).cancelAnimationFrame;
      enterHandles.forEach((h) => {
        if (h.kind === 'raf' && typeof caf === 'function') caf(h.id as number);
        else clearTimeout(h.id as ReturnType<typeof setTimeout>);
      });
      enterHandles.clear();
      listeners.clear();
    },
  };
}

let defaultOverlaySingleton: ReturnType<typeof createOverlayController> | null = null;

export function getDefaultOverlayController() {
  if (!defaultOverlaySingleton) {
    defaultOverlaySingleton = createOverlayController({
      defaultPlacement: 'top-right',
      defaultDuration: 4000,
      maxToasts: 20,
    });
  }
  return defaultOverlaySingleton;
}

export type ToastOptions = Partial<OverlayToastEntry>;

export const toast = /* @__PURE__ */ Object.assign(
  (title: string, opts?: ToastOptions) => getDefaultOverlayController().notify({ ...opts, type: opts?.type || 'default', title }),
  {
    success: (title: string, opts?: ToastOptions) => getDefaultOverlayController().success(title, opts),
    error: (title: string, opts?: ToastOptions) => getDefaultOverlayController().error(title, opts),
    warning: (title: string, opts?: ToastOptions) => getDefaultOverlayController().warning(title, opts),
    info: (title: string, opts?: ToastOptions) => getDefaultOverlayController().info(title, opts),
    loading: (title: string, opts?: ToastOptions) => getDefaultOverlayController().loading(title, opts),
    promise: <R,>(
      p: Promise<R> | (() => Promise<R>),
      m: { id?: string; loading: string; success: string | ((d: R) => string); error?: string | ((e: unknown) => string); description?: string; placement?: FloatingPlacement; meta?: Record<string, unknown> }
    ) => getDefaultOverlayController().promise(p, m),
    dismiss: (id?: string) => getDefaultOverlayController().dismissToast(id),
    dismissAll: () => getDefaultOverlayController().dismissAllToasts(),
    pause: (id?: string) => getDefaultOverlayController().pauseToast(id),
    resume: (id?: string) => getDefaultOverlayController().resumeToast(id),
    getQueue: () => getDefaultOverlayController().getToastQueue(),
    getController: () => getDefaultOverlayController(),
  }
);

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

export interface ExtractedFileResult {
  files: unknown[];
  firstFileName: string;
  previewUrl: string;
}

let lastPreviewUrl = '';

function sanitizeFileName(name: string): string {
  return Array.from(name).filter((ch) => ch.charCodeAt(0) >= 0x20 && ch.charCodeAt(0) !== 0x7f).join('').replace(/^.*[/\\]/, '').replace(/[/\\]/g, '');
}

function revokeLastPreviewUrl(): void {
  if (lastPreviewUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(lastPreviewUrl);
  }
  lastPreviewUrl = '';
}

export function extractFilesFromEvent(event: unknown): ExtractedFileResult {
  const ev = event as {
    target?: { files?: ArrayLike<{ name?: string; type?: string }> };
    dataTransfer?: { files?: ArrayLike<{ name?: string; type?: string }> };
  };
  const rawList = ev?.target?.files ?? ev?.dataTransfer?.files;
  const files = rawList ? Array.from(rawList) : [];
  const first = files[0] as { name?: string; type?: string } | undefined;
  const firstFileName = first?.name ? sanitizeFileName(first.name) : '';
  let previewUrl = '';
  if (
    first &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function' &&
    typeof Blob !== 'undefined' &&
    first instanceof Blob
  ) {
    revokeLastPreviewUrl();
    previewUrl = URL.createObjectURL(first);
    lastPreviewUrl = previewUrl;
  }
  return { files, firstFileName, previewUrl };
}

type FileCallback<T = void> = [T] extends [void] ? () => void : (val: T) => void;
function emitFileCallback<T>(cb: FileCallback<T> | undefined, val?: T): void {
  if (typeof cb === 'function') (cb as (v?: T) => void)(val);
}

export function handleFileSelectEvent(
  event: unknown,
  onFileNameChange?: FileCallback<string>,
  onFilesChange?: FileCallback<unknown[]>,
  onPreviewChange?: FileCallback<string>,
  onValueChange?: FileCallback<string> | FileCallback<unknown[]>
): ExtractedFileResult {
  const ev = event as { preventDefault?: () => void };
  ev?.preventDefault?.();
  const res = extractFilesFromEvent(event);
  if (res.firstFileName) {
    emitFileCallback(onFileNameChange, res.firstFileName);
  }
  if (res.files.length > 0) {
    emitFileCallback(onFilesChange, res.files);
  }
  if (res.previewUrl) {
    emitFileCallback(onPreviewChange, res.previewUrl);
  }
  if (onValueChange) {
    if (onFileNameChange) {
      if (res.firstFileName) emitFileCallback(onValueChange as FileCallback<string>, res.firstFileName);
    } else if (res.files.length > 0) {
      emitFileCallback(onValueChange as FileCallback<unknown[]>, res.files);
    }
  }
  return res;
}

export function clearFileInputEvent(
  event: unknown,
  onFileNameChange?: FileCallback<string>,
  onFilesChange?: FileCallback<unknown[]>,
  onClear?: FileCallback<void>,
  onPreviewChange?: FileCallback<string>,
  onValueChange?: FileCallback<string>
): void {
  const ev = event as {
    preventDefault?: () => void;
    stopPropagation?: () => void;
    currentTarget?: {
      parentElement?: { querySelector?: (s: string) => { value?: string } | null };
    };
  };
  ev?.preventDefault?.();
  ev?.stopPropagation?.();
  const input = ev?.currentTarget?.parentElement?.querySelector?.('input[type="file"]');
  if (input) {
    input.value = '';
  }
  revokeLastPreviewUrl();
  emitFileCallback(onFileNameChange, '');
  emitFileCallback(onFilesChange, []);
  emitFileCallback(onPreviewChange, '');
  emitFileCallback(onValueChange, '');
  emitFileCallback(onClear);
}

export function handleFileDragEnter(
  event: unknown,
  onDragStateChange?: FileCallback<boolean>
): void {
  const ev = event as {
    preventDefault?: () => void;
    currentTarget?: {
      _dragDepth?: number;
      setAttribute?: (name: string, value: string) => void;
    };
  };
  ev?.preventDefault?.();
  const el = ev?.currentTarget;
  if (!el) return;
  el._dragDepth = (el._dragDepth || 0) + 1;
  if (el._dragDepth === 1) {
    el.setAttribute?.('data-dragging', 'true');
    emitFileCallback(onDragStateChange, true);
  }
}

export function handleFileDragOver(event: unknown): void {
  const ev = event as { preventDefault?: () => void };
  ev?.preventDefault?.();
}

export function handleFileDragLeave(
  event: unknown,
  onDragStateChange?: FileCallback<boolean>
): void {
  const ev = event as {
    preventDefault?: () => void;
    currentTarget?: {
      _dragDepth?: number;
      removeAttribute?: (name: string) => void;
    };
  };
  ev?.preventDefault?.();
  const el = ev?.currentTarget;
  if (!el) return;
  el._dragDepth = Math.max(0, (el._dragDepth || 0) - 1);
  if (el._dragDepth === 0) {
    el.removeAttribute?.('data-dragging');
    emitFileCallback(onDragStateChange, false);
  }
}

export function handleFileDropEvent(
  event: unknown,
  onFileNameChange?: FileCallback<string>,
  onFilesChange?: FileCallback<unknown[]>,
  onDragStateChange?: FileCallback<boolean>
): ExtractedFileResult {
  const ev = event as {
    preventDefault?: () => void;
    currentTarget?: {
      _dragDepth?: number;
      removeAttribute?: (name: string) => void;
    };
  };
  ev?.preventDefault?.();
  const el = ev?.currentTarget;
  if (el) {
    el._dragDepth = 0;
    el.removeAttribute?.('data-dragging');
    emitFileCallback(onDragStateChange, false);
  }
  return handleFileSelectEvent(event, onFileNameChange, onFilesChange);
}

const NATURAL_COLLATOR =
  typeof Intl !== 'undefined' && typeof Intl.Collator === 'function'
    ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    : null;

const UNSAFE_TABLE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function getTableCellValue<T>(row: T, keyPath: keyof T | string): unknown {
  if (row == null || !keyPath) return undefined;
  const k = String(keyPath);
  if (UNSAFE_TABLE_KEYS.has(k)) return undefined;
  const direct = Object.prototype.hasOwnProperty.call(row, k) ? (row as Record<string, unknown>)[k] : undefined;
  if (direct !== undefined || !k.includes('.')) return direct;
  const parts = k.split('.');
  let cur: unknown = row;
  for (const part of parts) {
    if (cur == null || typeof cur !== 'object' || UNSAFE_TABLE_KEYS.has(part)) return undefined;
    if (!Object.prototype.hasOwnProperty.call(cur, part)) return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

export type TableComparator<T> = (a: T, b: T) => number;

export function sortTableRows<T>(
  rows: T[],
  sortKey: keyof T | string,
  direction: 'asc' | 'desc' = 'asc',
  customComparator?: TableComparator<T>
): T[] {
  if (!sortKey || !Array.isArray(rows)) return rows ? [...rows] : [];
  const modifier = direction === 'desc' ? -1 : 1;

  if (typeof customComparator === 'function') {
    return [...rows].sort((a, b) => customComparator(a, b) * modifier);
  }

  return [...rows].sort((a, b) => {
    const valA = getTableCellValue(a, sortKey);
    const valB = getTableCellValue(b, sortKey);
    if (valA === valB) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;
    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * modifier;
    }
    const strA = String(valA);
    const strB = String(valB);
    const cmp = NATURAL_COLLATOR
      ? NATURAL_COLLATOR.compare(strA, strB)
      : strA.localeCompare(strB, undefined, { numeric: true });
    return cmp * modifier;
  });
}

export function paginateTableRows<T>(rows: T[], page = 1, pageSize = 10) {
  const totalItems = rows ? rows.length : 0;
  const safePageSize = pageSize > 0 ? pageSize : 10;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  const data = rows ? rows.slice(start, start + safePageSize) : [];
  return {
    data,
    totalPages,
    totalItems,
    currentPage,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1,
  };
}

export function filterTableRows<T>(
  rows: T[],
  query: string,
  searchKeys?: Array<keyof T | string>,
  getSubRows?: (row: T) => T[] | undefined
): T[] {
  if (!query || !query.trim() || !Array.isArray(rows)) return rows ? [...rows] : [];
  const q = query.toLowerCase().trim();
  const rowMatches = (row: T): boolean => {
    const keys = searchKeys || (Object.keys(row as Record<string, unknown>) as Array<keyof T | string>);
    const directMatch = keys.some((k) => {
      const val = getTableCellValue(row, k);
      return val != null && String(val).toLowerCase().includes(q);
    });
    if (directMatch) return true;
    if (typeof getSubRows === 'function') {
      const children = getSubRows(row);
      if (Array.isArray(children) && children.some(rowMatches)) return true;
    }
    return false;
  };
  return rows.filter(rowMatches);
}

export function computeTableRowSpans<T>(
  rows: ReadonlyArray<T>,
  keys: ReadonlyArray<keyof T | string>
): Record<string, number[]> {
  const result: Record<string, number[]> = Object.create(null);
  const rowCount = Array.isArray(rows) ? rows.length : 0;
  if (!Array.isArray(keys) || keys.length === 0) return result;

  for (const rawKey of keys) {
    const k = String(rawKey);
    if (UNSAFE_TABLE_KEYS.has(k)) continue;
    result[k] = Array.from({ length: rowCount }, () => 1);
  }
  if (rowCount <= 1) return result;

  for (let colIdx = 0; colIdx < keys.length; colIdx++) {
    const key = String(keys[colIdx]!);
    const spans = result[key]!;
    let anchorIdx = 0;
    let anchorVal = getTableCellValue(rows[0]!, key);

    for (let rowIdx = 1; rowIdx < rowCount; rowIdx++) {
      const curVal = getTableCellValue(rows[rowIdx]!, key);
      let parentBroken = false;
      for (let p = 0; p < colIdx; p++) {
        const parentKey = String(keys[p]!);
        if (result[parentKey]![rowIdx] !== 0) {
          parentBroken = true;
          break;
        }
      }

      if (!parentBroken && curVal !== undefined && curVal !== null && curVal === anchorVal) {
        spans[anchorIdx]! += 1;
        spans[rowIdx] = 0;
      } else {
        anchorIdx = rowIdx;
        anchorVal = curVal;
        spans[rowIdx] = 1;
      }
    }
  }
  return result;
}

export interface SelectionState {
  checked: boolean;
  indeterminate: boolean;
  count: number;
}

export function getSelectionState(ids: string[], selected: string[] | ReadonlySet<string>): SelectionState {
  const picked = selected instanceof Set ? selected : new Set(selected || []);
  const visible = Array.from(new Set(ids || []));
  const count = visible.filter((id) => picked.has(id)).length;
  const checked = visible.length > 0 && count === visible.length;
  return { checked, indeterminate: count > 0 && !checked, count };
}

export function toggleSelection(selected: string[], ids: string[], checked: boolean): string[] {
  const next = new Set(selected || []);
  for (const id of ids || []) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return Array.from(next);
}

export type TableSortDirection = 'asc' | 'desc' | 'none';

export interface TableRowMeta {
  id: string;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  parentId?: string;
}

export interface TableVirtualConfig {
  enabled?: boolean;
  itemHeight?: number;
  itemHeights?: ReadonlyArray<number> | ((index: number) => number);
  containerHeight?: number;
  overscan?: number;
}

export interface TableInfiniteConfig {
  enabled?: boolean;
  hasMore?: boolean;
  threshold?: number;
  onLoadMore?: () => void | Promise<void>;
}

export function handleTableContainerScroll(
  event: unknown,
  onScroll?: (event: unknown) => void,
  onReachEnd?: () => void,
  reachEndThreshold = 64
): void {
  onScroll?.(event);
  if (!onReachEnd) return;
  const ev = event as { currentTarget?: ScrollBottomMetrics; target?: ScrollBottomMetrics } | null | undefined;
  const el = ev?.currentTarget ?? ev?.target;
  if (isNearScrollBottom(el, reachEndThreshold)) {
    onReachEnd();
  }
}

export interface TableControllerOptions<T extends Record<string, any>> {
  rows?: T[];
  data?: T[];
  getRowId?: (row: T, index: number) => string;
  getSubRows?: (row: T) => T[] | undefined;
  searchKeys?: Array<keyof T>;
  initialQuery?: string;
  initialFilters?: Record<string, string>;
  filterFn?: (row: T) => boolean;
  initialSortKey?: keyof T | string;
  initialSortDirection?: TableSortDirection;
  comparators?: Record<string, TableComparator<T>>;
  initialPage?: number;
  initialPageSize?: number;
  initialSelectedIds?: string[];
  initialExpandedIds?: string[];
  defaultExpandAll?: boolean;
  rowSpanKeys?: Array<keyof T | string>;
  virtual?: TableVirtualConfig;
  infinite?: TableInfiniteConfig;
}

export function createTableController<T extends Record<string, any>>(options: TableControllerOptions<T>) {
  const initialList = options.rows ?? options.data;
  let sourceRows = Array.isArray(initialList) ? [...initialList] : [];
  let query = options.initialQuery ?? '';
  let filters: Record<string, string> = Object.assign(Object.create(null), options.initialFilters || {});
  let sortKey = options.initialSortKey ? String(options.initialSortKey) : '';
  let sortDirection: TableSortDirection = options.initialSortDirection ?? 'none';
  let page = options.initialPage ?? 1;
  let pageSize = options.initialPageSize ?? 10;
  let selectedSet = new Set<string>(Array.isArray(options.initialSelectedIds) ? options.initialSelectedIds : []);
  const resolveRowId = options.getRowId ?? ((row: T, idx: number) => (row.id !== undefined ? String(row.id) : String(idx)));

  const collectAllRowIds = (list: T[], prefix = ''): string[] => {
    const ids: string[] = [];
    list.forEach((row, idx) => {
      const id = resolveRowId(row, idx);
      ids.push(id);
      if (typeof options.getSubRows === 'function') {
        const subs = options.getSubRows(row);
        if (Array.isArray(subs) && subs.length > 0) {
          ids.push(...collectAllRowIds(subs, `${id}.`));
        }
      }
    });
    return ids;
  };

  const collectExpandableRowIds = (list: T[]): string[] => {
    if (typeof options.getSubRows !== 'function') return collectAllRowIds(list);
    const ids: string[] = [];
    const walk = (items: T[]) => {
      items.forEach((row, idx) => {
        const subs = options.getSubRows!(row);
        if (Array.isArray(subs) && subs.length > 0) {
          ids.push(resolveRowId(row, idx));
          walk(subs);
        }
      });
    };
    walk(list);
    return ids;
  };

  const initialExpanded = options.defaultExpandAll
    ? collectExpandableRowIds(sourceRows)
    : Array.isArray(options.initialExpandedIds)
      ? options.initialExpandedIds
      : [];
  let expandedSet = new Set<string>(initialExpanded);

  let scrollTop = 0;
  let containerHeight = options.virtual?.containerHeight ?? 400;
  let hasMore = options.infinite?.hasMore ?? false;
  let isLoadingMore = false;

  const listeners = new Set<() => void>();
  let rowsDirty = true;
  let dirty = true;
  let cachedRowPipeline: {
    allRows: T[];
    filteredRows: T[];
    sortedRows: T[];
    flattenedVisible: T[];
    visibleIds: string[];
    rowMeta: Record<string, TableRowMeta>;
    rowSpans: Record<string, number[]>;
    paged: ReturnType<typeof paginateTableRows<T>>;
    selectedIds: string[];
    expandedIds: string[];
    selectionState: ReturnType<typeof getSelectionState>;
    virtualOffsets?: number[];
    nonVirtualWindow?: VirtualWindowResult;
  } | null = null;
  let cachedSnapshot: ReturnType<typeof buildSnapshot> | null = null;

  const notify = (rowsChanged = true) => {
    if (rowsChanged) rowsDirty = true;
    dirty = true;
    for (const fn of listeners) fn();
  };

  const sortRecursive = (list: T[], key: string, dir: 'asc' | 'desc'): T[] => {
    const comp = options.comparators?.[key];
    const sorted = sortTableRows(list, key, dir, comp);
    if (typeof options.getSubRows !== 'function') return sorted;
    return sorted.map((row) => {
      const subs = options.getSubRows!(row);
      if (!Array.isArray(subs) || subs.length === 0) return row;
      const sortedSubs = sortRecursive(subs, key, dir);
      return Object.assign({}, row, { subRows: sortedSubs, children: sortedSubs });
    });
  };

  const buildRowPipeline = () => {
    const step1 = filterByCriteria(sourceRows, filters);
    const step2 = options.filterFn ? step1.filter(options.filterFn) : step1;
    const filteredRows = filterTableRows(step2, query, options.searchKeys, options.getSubRows);
    const sortedRows =
      sortKey && (sortDirection === 'asc' || sortDirection === 'desc')
        ? sortRecursive(filteredRows, sortKey, sortDirection)
        : filteredRows;

    const isVirtualOrInfinite = Boolean(options.virtual?.enabled || options.infinite?.enabled);
    const paged = isVirtualOrInfinite
      ? {
          data: sortedRows,
          totalPages: 1,
          totalItems: sortedRows.length,
          currentPage: 1,
          hasNext: false,
          hasPrev: false,
        }
      : paginateTableRows(sortedRows, page, pageSize);

    const rowMeta: Record<string, TableRowMeta> = Object.create(null);
    const flattenedVisible: T[] = [];
    const visibleIds: string[] = [];

    const flattenRows = (items: T[], depth: number, baseIdxOffset: number, parentId?: string) => {
      items.forEach((row, idx) => {
        const id = resolveRowId(row, baseIdxOffset + idx);
        const subs = typeof options.getSubRows === 'function' ? options.getSubRows(row) : undefined;
        const hasChildren = Array.isArray(subs) && subs.length > 0;
        const isExpanded = expandedSet.has(id);
        rowMeta[id] = { id, depth, hasChildren, isExpanded, ...(parentId !== undefined ? { parentId } : {}) };
        flattenedVisible.push(row);
        visibleIds.push(id);
        if (hasChildren && isExpanded) {
          flattenRows(subs!, depth + 1, 0, id);
        }
      });
    };

    flattenRows(paged.data, 0, (paged.currentPage - 1) * pageSize);

    const selectedIds = Array.from(selectedSet);
    const expandedIds = Array.from(expandedSet);
    const selectionState = getSelectionState(visibleIds, selectedSet);
    const rowSpans =
      Array.isArray(options.rowSpanKeys) && options.rowSpanKeys.length > 0
        ? computeTableRowSpans(flattenedVisible, options.rowSpanKeys)
        : {};

    const defaultItemHeight = options.virtual?.itemHeight ?? 48;
    const virtualOffsets =
      options.virtual?.enabled && options.virtual.itemHeights
        ? buildVirtualOffsets(flattenedVisible.length, defaultItemHeight, options.virtual.itemHeights)
        : undefined;

    const nonVirtualWindow: VirtualWindowResult | undefined = options.virtual?.enabled
      ? undefined
      : {
          startIndex: 0,
          endIndex: flattenedVisible.length,
          virtualItems: flattenedVisible.map((_, index) => ({
            index,
            start: index * defaultItemHeight,
            size: defaultItemHeight,
            end: (index + 1) * defaultItemHeight,
          })),
          paddingTop: 0,
          paddingBottom: 0,
          totalHeight: flattenedVisible.length * defaultItemHeight,
          clampedScrollTop: 0,
        };

    return {
      allRows: sourceRows,
      filteredRows,
      sortedRows,
      flattenedVisible,
      visibleIds,
      rowMeta,
      rowSpans,
      paged,
      selectedIds,
      expandedIds,
      selectionState,
      virtualOffsets,
      nonVirtualWindow,
    };
  };

  const buildSnapshot = () => {
    if (rowsDirty || !cachedRowPipeline) {
      cachedRowPipeline = buildRowPipeline();
      rowsDirty = false;
    }
    const pipe = cachedRowPipeline;

    const virtualWindow: VirtualWindowResult = options.virtual?.enabled
      ? getVirtualWindow({
          totalItems: pipe.flattenedVisible.length,
          itemHeight: options.virtual.itemHeight ?? 48,
          itemHeights: options.virtual.itemHeights,
          offsets: pipe.virtualOffsets,
          containerHeight,
          scrollTop,
          overscan: options.virtual.overscan ?? 3,
        })
      : pipe.nonVirtualWindow!;

    const virtualRows = options.virtual?.enabled
      ? pipe.flattenedVisible.slice(virtualWindow.startIndex, virtualWindow.endIndex)
      : pipe.flattenedVisible;

    return {
      rows: pipe.flattenedVisible,
      allRows: pipe.allRows,
      filteredRows: pipe.filteredRows,
      sortedRows: pipe.sortedRows,
      visibleRows: pipe.flattenedVisible,
      virtualRows,
      visibleIds: pipe.visibleIds,
      rowMeta: pipe.rowMeta,
      rowSpans: pipe.rowSpans,
      virtualWindow,
      scrollTop: virtualWindow.clampedScrollTop,
      containerHeight,
      hasMore,
      isLoadingMore,
      query,
      filters: { ...filters },
      sortKey,
      sortDirection,
      page: pipe.paged.currentPage,
      currentPage: pipe.paged.currentPage,
      pageSize,
      totalPages: pipe.paged.totalPages,
      totalItems: pipe.paged.totalItems,
      hasNext: pipe.paged.hasNext,
      hasPrev: pipe.paged.hasPrev,
      selectedIds: pipe.selectedIds,
      expandedIds: pipe.expandedIds,
      selectionState: pipe.selectionState,
      isEmpty: pipe.flattenedVisible.length === 0,
    };
  };

  const computeSnapshot = () => {
    if (!dirty && cachedSnapshot) return cachedSnapshot;
    cachedSnapshot = buildSnapshot();
    dirty = false;
    return cachedSnapshot;
  };

  const setQuery = (nextQuery: string) => {
    query = nextQuery ?? '';
    page = 1;
    scrollTop = 0;
    notify();
  };

  const setFilter = (key: keyof T | string, value: string) => {
    const k = String(key);
    if (UNSAFE_TABLE_KEYS.has(k)) return;
    if (!value || value === 'all') delete filters[k];
    else filters[k] = value;
    page = 1;
    scrollTop = 0;
    notify();
  };

  const clearFilters = () => {
    filters = Object.create(null);
    page = 1;
    scrollTop = 0;
    notify();
  };

  const toggleSort = (key: keyof T | string) => {
    const k = String(key);
    if (sortKey !== k) {
      sortKey = k;
      sortDirection = 'asc';
    } else if (sortDirection === 'asc') sortDirection = 'desc';
    else if (sortDirection === 'desc') {
      sortDirection = 'none';
      sortKey = '';
    } else sortDirection = 'asc';
    page = 1;
    scrollTop = 0;
    notify();
  };

  const setSort = (key: keyof T | string, direction: TableSortDirection) => {
    sortKey = direction === 'none' ? '' : String(key);
    sortDirection = direction;
    page = 1;
    scrollTop = 0;
    notify();
  };

  const setPage = (nextPage: number) => {
    page = Math.max(1, nextPage || 1);
    scrollTop = 0;
    notify();
  };

  const setPageSize = (nextSize: number) => {
    pageSize = Math.max(1, nextSize || 10);
    page = 1;
    scrollTop = 0;
    notify();
  };

  const toggleRow = (id: string, checked?: boolean) => {
    const nextChecked = checked !== undefined ? checked : !selectedSet.has(id);
    if (nextChecked) selectedSet.add(id);
    else selectedSet.delete(id);
    notify();
  };

  const toggleAllVisible = (checked: boolean) => {
    const snap = computeSnapshot();
    for (const id of snap.visibleIds) {
      if (checked) selectedSet.add(id);
      else selectedSet.delete(id);
    }
    notify();
  };

  const clearSelection = () => {
    if (selectedSet.size === 0) return;
    selectedSet.clear();
    notify();
  };

  const isExpanded = (id: string): boolean => expandedSet.has(id);

  const toggleExpand = (id: string, expanded?: boolean) => {
    const next = expanded !== undefined ? expanded : !expandedSet.has(id);
    if (next) expandedSet.add(id);
    else expandedSet.delete(id);
    notify();
  };

  const expandAll = (ids?: string[]) => {
    const targetIds = Array.isArray(ids) ? ids : collectExpandableRowIds(sourceRows);
    for (const id of targetIds) expandedSet.add(id);
    notify();
  };

  const collapseAll = () => {
    if (expandedSet.size === 0) return;
    expandedSet.clear();
    notify();
  };

  const setRows = (nextRows: T[]) => {
    sourceRows = Array.isArray(nextRows) ? [...nextRows] : [];
    const allValidIds = collectAllRowIds(sourceRows);
    selectedSet = new Set(retainValidIds(allValidIds, Array.from(selectedSet)));
    expandedSet = new Set(retainValidIds(allValidIds, Array.from(expandedSet)));
    notify();
  };

  const appendRows = (nextRows: T[], appendOpts?: { hasMore?: boolean; dedupe?: boolean }) => {
    if (!Array.isArray(nextRows) || nextRows.length === 0) {
      if (appendOpts?.hasMore !== undefined) hasMore = appendOpts.hasMore;
      isLoadingMore = false;
      notify();
      return;
    }
    const shouldDedupe = appendOpts?.dedupe !== false;
    if (shouldDedupe) {
      const existingIds = new Set(sourceRows.map((r, i) => resolveRowId(r, i)));
      const baseLen = sourceRows.length;
      nextRows.forEach((row, i) => {
        const id = resolveRowId(row, baseLen + i);
        if (!existingIds.has(id)) {
          existingIds.add(id);
          sourceRows.push(row);
        }
      });
    } else {
      sourceRows = [...sourceRows, ...nextRows];
    }
    if (appendOpts?.hasMore !== undefined) hasMore = appendOpts.hasMore;
    isLoadingMore = false;
    notify();
  };

  const setScrollTop = (nextScrollTop: number) => {
    const safe = Math.max(0, Number.isFinite(nextScrollTop) ? nextScrollTop : 0);
    if (safe === scrollTop) return;
    scrollTop = safe;
    notify(false);
  };

  const setContainerHeight = (nextHeight: number) => {
    const safe = Math.max(0, Number.isFinite(nextHeight) ? nextHeight : 0);
    if (safe === containerHeight) return;
    containerHeight = safe;
    notify(false);
  };

  const setHasMore = (nextHasMore: boolean) => {
    hasMore = Boolean(nextHasMore);
    notify(false);
  };

  const setLoadingMore = (loading: boolean) => {
    isLoadingMore = Boolean(loading);
    notify(false);
  };

  const triggerLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    isLoadingMore = true;
    notify(false);
    const res = options.infinite?.onLoadMore?.();
    if (res && typeof (res as Promise<void>).finally === 'function') {
      (res as Promise<void>).catch(() => {
        isLoadingMore = false;
        notify(false);
      });
    }
  };

  const getCellRowSpan = (rowIndex: number, key: keyof T | string): number => {
    const snap = computeSnapshot();
    const spans = snap.rowSpans[String(key)];
    if (!spans || rowIndex < 0 || rowIndex >= spans.length) return 1;
    return spans[rowIndex]!;
  };

  const reset = () => {
    query = options.initialQuery ?? '';
    filters = { ...options.initialFilters };
    sortKey = options.initialSortKey ? String(options.initialSortKey) : '';
    sortDirection = options.initialSortDirection ?? 'none';
    page = options.initialPage ?? 1;
    pageSize = options.initialPageSize ?? 10;
    selectedSet = new Set(Array.isArray(options.initialSelectedIds) ? options.initialSelectedIds : []);
    expandedSet = new Set(
      options.defaultExpandAll
        ? collectExpandableRowIds(sourceRows)
        : Array.isArray(options.initialExpandedIds)
          ? options.initialExpandedIds
          : []
    );
    scrollTop = 0;
    hasMore = options.infinite?.hasMore ?? false;
    isLoadingMore = false;
    notify();
  };

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getState: computeSnapshot,
    getSnapshot: computeSnapshot,
    dispose: () => {
      listeners.clear();
    },
    setRows,
    appendRows,
    setQuery,
    setFilter,
    clearFilters,
    toggleSort,
    setSort,
    setPage,
    setPageSize,
    toggleRow,
    toggleAllVisible,
    clearSelection,
    isExpanded,
    toggleExpand,
    expandAll,
    collapseAll,
    setScrollTop,
    setContainerHeight,
    setHasMore,
    setLoadingMore,
    triggerLoadMore,
    getCellRowSpan,
    reset,
    bindSearch: () => ({ value: query, onValueChange: (q: string) => setQuery(q) }),
    bindHeaderSort: (key: keyof T | string) => {
      const k = String(key);
      const dir: TableSortDirection = sortKey === k ? sortDirection : 'none';
      return { sortable: true, sortDirection: dir, onSort: () => toggleSort(k) };
    },
    bindHeaderCheckbox: () => {
      const snap = computeSnapshot();
      return {
        checked: snap.selectionState.checked,
        indeterminate: snap.selectionState.indeterminate,
        onCheckedChange: (checked: boolean) => toggleAllVisible(checked),
      };
    },
    bindRow: (id: string) => ({
      selected: selectedSet.has(id),
      expanded: expandedSet.has(id),
    }),
    bindRowCheckbox: (id: string) => ({
      checked: selectedSet.has(id),
      onCheckedChange: (checked: boolean) => toggleRow(id, checked),
    }),
    bindExpandTrigger: (id: string) => {
      const snap = computeSnapshot();
      const meta = snap.rowMeta[id];
      return {
        expanded: expandedSet.has(id),
        expandable: meta ? ( typeof options.getSubRows === 'function' ? meta.hasChildren : true ) : true,
        depth: meta?.depth ?? 0,
        onToggle: () => toggleExpand(id),
      };
    },
    bindExpandableRow: (id: string, colSpan = 5) => ({
      expanded: expandedSet.has(id),
      colSpan,
    }),
    bindPagination: () => {
      const snap = computeSnapshot();
      return {
        currentPage: snap.page,
        totalPages: snap.totalPages,
        onPageChange: (nextPage: number) => setPage(nextPage),
      };
    },
    bindVirtualScroll: () => ({
      stickyHeader: true,
      maxHeight: `${containerHeight}px`,
      onScroll: (event: unknown) => {
        const ev = (event ?? {}) as { currentTarget?: ScrollBottomMetrics; target?: ScrollBottomMetrics };
        const el = ev.currentTarget ?? ev.target;
        if (!el) return;
        setScrollTop(el.scrollTop);
        if (options.infinite?.enabled && isNearScrollBottom(el, options.infinite.threshold ?? 64)) {
          triggerLoadMore();
        }
      },
    }),
    bindInfiniteScroll: () => ({
      reachEndThreshold: options.infinite?.threshold ?? 64,
      onReachEnd: () => triggerLoadMore(),
      onScroll: (event: unknown) => {
        const ev = (event ?? {}) as { currentTarget?: ScrollBottomMetrics; target?: ScrollBottomMetrics };
        const el = ev.currentTarget ?? ev.target;
        if (el && isNearScrollBottom(el, options.infinite?.threshold ?? 64)) {
          triggerLoadMore();
        }
      },
    }),
  };
}

export function scaleLinear(options: { domain: [number, number]; range: [number, number] }) {
  const [d0, d1] = options.domain;
  const [r0, r1] = options.range;
  const spanD = d1 - d0 === 0 ? 1 : d1 - d0;
  const spanR = r1 - r0;
  const fn = (value: number): number => r0 + ((value - d0) / spanD) * spanR;
  fn.ticks = (count = 5): number[] => {
    const step = (d1 - d0) / Math.max(1, count - 1);
    return Array.from({ length: count }, (_, i) => d0 + i * step);
  };
  return fn;
}

export function scaleBand(options: { domain: string[]; range: [number, number]; padding?: number }) {
  const { domain, range, padding = 0.1 } = options;
  const n = domain.length;
  const span = range[1] - range[0];
  const step = n > 0 ? span / (n - padding) : 0;
  const bandwidth = step * (1 - padding);
  const indexMap = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const key = domain[i]!;
    if (!indexMap.has(key)) indexMap.set(key, i);
  }
  const fn = (key: string): number => {
    const idx = indexMap.get(key);
    return idx !== undefined ? range[0] + idx * step : range[0];
  };
  fn.bandwidth = bandwidth;
  fn.step = step;
  return fn;
}

export function getSmoothBezierPath(points: Array<{ x: number; y: number }>): string {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`;
  if (points.length === 2) return `M ${points[0]!.x} ${points[0]!.y} L ${points[1]!.x} ${points[1]!.y}`;
  const n = points.length;
  const dx: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const deltaX = points[i + 1]!.x - points[i]!.x;
    dx.push(deltaX);
    d.push(deltaX === 0 ? 0 : (points[i + 1]!.y - points[i]!.y) / deltaX);
  }
  const m: number[] = Array.from({ length: n }, () => 0);
  m[0] = 0;
  m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    const dPrev = d[i - 1]!;
    const dNext = d[i]!;
    m[i] = dPrev * dNext <= 0 ? 0 : (dPrev + dNext) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    const slope = d[i]!;
    if (slope === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i]! / slope;
      const b = m[i + 1]! / slope;
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        m[i] = t * a * slope;
        m[i + 1] = t * b * slope;
      }
    }
  }
  let path = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < n - 1; i++) {
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const segDx = dx[i]!;
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    const cp1x = p1.x + segDx * 0.4;
    const cp1y = Math.min(maxY, Math.max(minY, p1.y + m[i]! * segDx * 0.4));
    const cp2x = p2.x - segDx * 0.4;
    const cp2y = Math.min(maxY, Math.max(minY, p2.y - m[i + 1]! * segDx * 0.4));
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export function getAreaPath(points: Array<{ x: number; y: number }>, baselineY = 100): string {
  if (!points || points.length === 0) return '';
  const curve = getSmoothBezierPath(points);
  const first = points[0]!;
  const last = points[points.length - 1]!;
  return `${curve} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

export function getPieSlices(values: number[], radius = 50, innerRadius = 0) {
  const total = values.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);
  if (total <= 0) return [];
  let currentAngle = 0;
  return values.map((val, index) => {
    const fraction = val > 0 ? val / total : 0;
    const startAngle = currentAngle;
    const endAngle = currentAngle + fraction * 2 * Math.PI;
    currentAngle = endAngle;
    const x1 = radius + radius * Math.sin(startAngle);
    const y1 = radius - radius * Math.cos(startAngle);
    const x2 = radius + radius * Math.sin(endAngle);
    const y2 = radius - radius * Math.cos(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const ix1 = radius + innerRadius * Math.sin(endAngle);
    const iy1 = radius - innerRadius * Math.cos(endAngle);
    const ix2 = radius + innerRadius * Math.sin(startAngle);
    const iy2 = radius - innerRadius * Math.cos(startAngle);
    const path = innerRadius > 0
      ? `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${ix1.toFixed(2)} ${iy1.toFixed(2)} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2.toFixed(2)} ${iy2.toFixed(2)} Z`
      : `M ${radius} ${radius} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    return { index, value: val, fraction, startAngle, endAngle, path, isDonut: innerRadius > 0 };
  });
}

export interface ChartTooltipContext {
  label: string;
  value: number;
  pointIndex?: number;
  seriesIndex?: number;
  seriesName?: string;
  total?: number;
  percentage?: number;
  x?: number;
  y?: number;
  kind?: string;
}

export interface SharedTooltipItem {
  key: string;
  name: string;
  colorClass: string;
  colorStyle?: string;
  displayValue: string;
}

export interface SharedChartTooltip {
  label: string;
  items: SharedTooltipItem[];
}

export interface ChartPt {
  label: string;
  value?: number;
  values?: number[];
  tooltip?: string | ((ctx: ChartTooltipContext) => string);
}

export interface ChartScatterPt {
  label?: string;
  x: number;
  y: number;
  series?: number;
  tooltip?: string | ((ctx: ChartTooltipContext) => string);
}

export interface ChartWaterfallPt {
  label: string;
  value: number;
  isTotal?: boolean;
  tooltip?: string | ((ctx: ChartTooltipContext) => string);
}

function resolveChartTooltip(
  itemTooltip: string | ((ctx: ChartTooltipContext) => string) | undefined,
  formatTooltip: ((ctx: ChartTooltipContext) => string) | undefined,
  ctx: ChartTooltipContext,
  fallback: string
): string {
  if (typeof itemTooltip === 'function') return itemTooltip(ctx);
  if (itemTooltip) return itemTooltip;
  if (typeof formatTooltip === 'function') return formatTooltip(ctx);
  return fallback;
}

const SERIES_BG = ['kd:bg-chart-series-1', 'kd:bg-chart-series-2', 'kd:bg-chart-series-3', 'kd:bg-chart-series-4', 'kd:bg-chart-series-5'];
const SERIES_STROKE = ['kd:stroke-chart-series-1', 'kd:stroke-chart-series-2', 'kd:stroke-chart-series-3', 'kd:stroke-chart-series-4', 'kd:stroke-chart-series-5'];
const SERIES_FILL = ['kd:fill-chart-series-1', 'kd:fill-chart-series-2', 'kd:fill-chart-series-3', 'kd:fill-chart-series-4', 'kd:fill-chart-series-5'];
const SERIES_TEXT = ['kd:text-chart-series-1', 'kd:text-chart-series-2', 'kd:text-chart-series-3', 'kd:text-chart-series-4', 'kd:text-chart-series-5'];

export function formatChartValue(value: number, formatValue?: (val: number) => string): string {
  return typeof formatValue === 'function' ? formatValue(value) : String(value);
}

export function resolveSeriesColor(
  overrideColor: string | undefined,
  sIdx: number,
  defaultStroke = 'kd:stroke-chart-series-1',
  defaultFill = 'kd:fill-chart-series-1'
) {
  if (overrideColor) {
    const trimmed = overrideColor.trim();
    const bracketMatch = trimmed.match(/^(?:kd:)?(?:bg|stroke|fill|text)-\[([^\]]+)\]$/);
    const rawColor = bracketMatch ? bracketMatch[1]!.trim() : trimmed;
    if (rawColor.startsWith('#') || rawColor.startsWith('rgb') || rawColor.startsWith('hsl') || rawColor.startsWith('var(')) {
      return {
        strokeClass: '',
        fillClass: '',
        bgClass: '',
        textClass: '',
        strokeStyle: rawColor,
        fillStyle: rawColor,
        bgStyle: rawColor,
      };
    }
    const token = trimmed.replace(/^(?:kd:)?(bg|stroke|fill|text)-/, '');
    return {
      strokeClass: `kd:stroke-${token}`,
      fillClass: `kd:fill-${token}`,
      bgClass: `kd:bg-${token}`,
      textClass: `kd:text-${token}`,
      strokeStyle: undefined,
      fillStyle: undefined,
      bgStyle: undefined,
    };
  }
  const normStroke = defaultStroke && !defaultStroke.startsWith('kd:') ? `kd:${defaultStroke}` : defaultStroke;
  const normFill = defaultFill && !defaultFill.startsWith('kd:') ? `kd:${defaultFill}` : defaultFill;
  const strokeClass = sIdx === 0 && normStroke ? normStroke : SERIES_STROKE[sIdx % SERIES_STROKE.length]!;
  const fillClass = sIdx === 0 && normFill ? normFill : SERIES_FILL[sIdx % SERIES_FILL.length]!;
  const bgClass = sIdx === 0 && normFill ? normFill.replace(/^(?:kd:)?fill-/, 'kd:bg-') : SERIES_BG[sIdx % SERIES_BG.length]!;
  const textClass = sIdx === 0 && normFill ? normFill.replace(/^(?:kd:)?fill-/, 'kd:text-') : SERIES_TEXT[sIdx % SERIES_TEXT.length]!;
  return {
    strokeClass,
    fillClass,
    bgClass,
    textClass,
    strokeStyle: undefined,
    fillStyle: undefined,
    bgStyle: undefined,
  };
}

export function buildSharedTooltipData(
  label: string,
  values: number[],
  seriesNames?: string[],
  seriesColors?: string[],
  formatValue?: (val: number) => string,
  defaultColorClass = 'kd:bg-chart-series-1',
  mutedSeries?: ReadonlyArray<number> | ReadonlySet<number>,
  precomputedColors?: ReadonlyArray<ReturnType<typeof resolveSeriesColor>>
): SharedChartTooltip {
  const defaultFill = defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:fill-');
  const defaultStroke = defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:stroke-');
  const mutedSet = mutedSeries instanceof Set ? mutedSeries : new Set(mutedSeries || []);
  return {
    label,
    items: values
      .map((v, sIdx) => {
        const colors = precomputedColors?.[sIdx] ?? resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill);
        return {
          key: `${label}-tip-${sIdx}`,
          name: seriesNames?.[sIdx] || `Series ${sIdx + 1}`,
          colorClass: colors.bgClass,
          colorStyle: colors.bgStyle,
          displayValue: formatChartValue(v, formatValue),
          seriesIndex: sIdx,
        };
      })
      .filter((it) => !mutedSet.has(it.seriesIndex)),
  };
}

export function formatSharedTooltipText(shared: SharedChartTooltip): string {
  return `${shared.label}: ${shared.items.map((it) => `${it.name} ${it.displayValue}`).join(' • ')}`;
}

export function getChartBarState(
  data?: ChartPt[],
  defaultColorClass = 'kd:bg-chart-series-1',
  stacked = false,
  maxScale?: number,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false
) {
  const rawRows = data || [];
  let max = 0;
  let total = 0;
  let maxSeriesCount = 1;

  for (const r of rawRows) {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    if (vals.length > maxSeriesCount) maxSeriesCount = vals.length;
    let rowSum = 0;
    for (const v of vals) {
      if (v > max) max = v;
      if (v > 0) rowSum += v;
      total += v;
    }
    if (stacked && rowSum > max) max = rowSum;
  }

  const scaleMax = maxScale && maxScale > 0 ? maxScale : max;
  const toPct = (val: number) => (scaleMax <= 0 || val < 0 ? '0%' : `${Math.min(100, (val / scaleMax) * 100)}%`);
  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const defaultFill = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:fill-') : 'kd:fill-chart-series-1';
  const defaultStroke = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:stroke-') : 'kd:stroke-chart-series-1';
  const resolvedColors = Array.from({ length: maxSeriesCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill)
  );
  const emptyMuted = new Set<number>();

  const rows = rawRows.map((r, rIdx) => {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const rowSum = vals.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);
    const primaryVal = stacked ? rowSum : (vals[0] ?? 0);
    const bars = vals.map((v, sIdx) => {
      const colors = resolvedColors[sIdx] ?? resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill);
      const sName = seriesNames?.[sIdx];
      const pct = total > 0 ? Math.round((v / total) * 100) : 0;
      return {
        key: `${r.label || rIdx}-bar-${sIdx}`,
        value: v,
        displayValue: fmtVal(v),
        showDataLabel: !(hideZeroDataLabels && v === 0),
        height: toPct(v),
        seriesIndex: sIdx,
        seriesName: sName,
        colorClass: colors.bgClass,
        colorStyle: colors.bgStyle,
        tooltipText: resolveChartTooltip(
          r.tooltip,
          formatTooltip,
          { label: r.label, value: v, seriesIndex: sIdx, seriesName: sName, total: rowSum, percentage: pct },
          vals.length > 1 || sName
            ? `${r.label} • ${sName || `Series ${sIdx + 1}`}: ${fmtVal(v)} (Total: ${fmtVal(rowSum)})`
            : `${r.label}: ${fmtVal(v)}`
        ),
      };
    });
    return {
      key: `bar-row-${rIdx}`,
      label: r.label,
      value: primaryVal,
      displayValue: fmtVal(primaryVal),
      showDataLabel: !(hideZeroDataLabels && primaryVal === 0),
      height: toPct(primaryVal),
      sharedTooltip: buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, formatValue, defaultColorClass, emptyMuted, resolvedColors),
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: primaryVal, seriesIndex: 0, seriesName: seriesNames?.[0], total: rowSum },
        vals.length > 1
          ? `${r.label}: ${vals.map((v, i) => `${seriesNames?.[i] || `S${i + 1}`} ${fmtVal(v)}`).join(' • ')} (Total: ${fmtVal(rowSum)})`
          : `${r.label}: ${fmtVal(vals[0] ?? 0)}`
      ),
      bars,
    };
  });

  return {
    rows,
    max,
    total,
    barHeight: (val: number) => toPct(val),
  };
}

export function getChartLineAxisPoints(
  data?: ChartPt[],
  zoomRange?: readonly [number, number]
) {
  const rawRows = data || [];
  const count = rawRows.length;
  const hasZoom = Boolean(zoomRange && zoomRange.length >= 2 && count > 1);
  const rawStart = hasZoom && Number.isFinite(zoomRange![0]) ? Math.floor(zoomRange![0]) : 0;
  const rawEnd = hasZoom && Number.isFinite(zoomRange![1]) ? Math.floor(zoomRange![1]) : count;
  const winStart = hasZoom ? Math.max(0, Math.min(count - 1, Math.min(rawStart, rawEnd))) : 0;
  const winEnd = hasZoom ? Math.min(count, Math.max(winStart + 1, Math.max(rawStart, rawEnd))) : count;
  const winCount = Math.max(1, winEnd - winStart);
  return rawRows.map((r, i) => ({
    key: `pt-${i}`,
    label: r.label,
    inWindow: i >= winStart && i < winEnd,
    x: winCount > 1 ? Number((((i - winStart) / (winCount - 1)) * 100).toFixed(2)) : 50,
  }));
}

export function getChartLineState(
  data?: ChartPt[],
  defaultStroke = 'kd:stroke-chart-series-1',
  defaultFill = 'kd:fill-chart-series-1',
  maxScale?: number,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false,
  mutedSeries?: ReadonlyArray<number>,
  zoomRange?: readonly [number, number]
) {
  const rawRows = data || [];
  const count = rawRows.length;
  const mutedSet = new Set(mutedSeries || []);
  const hasZoom = Boolean(zoomRange && zoomRange.length >= 2 && count > 1);
  const rawStart = hasZoom && Number.isFinite(zoomRange![0]) ? Math.floor(zoomRange![0]) : 0;
  const rawEnd = hasZoom && Number.isFinite(zoomRange![1]) ? Math.floor(zoomRange![1]) : count;
  const winStart = hasZoom ? Math.max(0, Math.min(count - 1, Math.min(rawStart, rawEnd))) : 0;
  const winEnd = hasZoom ? Math.min(count, Math.max(winStart + 1, Math.max(rawStart, rawEnd))) : count;
  const winCount = Math.max(1, winEnd - winStart);
  let max = 0;
  let total = 0;
  let maxSeriesCount = 1;

  for (let rIdx = 0; rIdx < count; rIdx++) {
    const r = rawRows[rIdx]!;
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    if (vals.length > maxSeriesCount) maxSeriesCount = vals.length;
    if (rIdx < winStart || rIdx >= winEnd) continue;
    for (let sIdx = 0; sIdx < vals.length; sIdx++) {
      if (mutedSet.has(sIdx)) continue;
      const v = vals[sIdx]!;
      if (v > max) max = v;
      total += v;
    }
  }
  const scaleMax = maxScale && maxScale > 0 ? maxScale : (max > 0 ? max : 1);
  if (max <= 0) max = 1;
  const colWidth = winCount > 1 ? Number((100 / (winCount - 1)).toFixed(2)) : 100;
  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const toX = (idx: number) => (winCount > 1 ? Number((((idx - winStart) / (winCount - 1)) * 100).toFixed(2)) : 50);
  const resolvedColors = Array.from({ length: maxSeriesCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill)
  );
  const defaultTooltipBg = defaultFill.replace(/^(?:kd:)?fill-/, 'kd:bg-');

  const lines = Array.from({ length: maxSeriesCount }, (_, sIdx) => {
    const isMuted = mutedSet.has(sIdx);
    const pts = rawRows.map((r, i) => {
      const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
      const rawVal = vals[sIdx] ?? (sIdx === 0 ? vals[0] ?? 0 : 0);
      const val = isMuted ? 0 : rawVal;
      const x = toX(i);
      const y = isMuted ? 100 : 100 - Math.min(100, Math.max(0, (val / scaleMax) * 100));
      return { x, y, val };
    });
    const colors = resolvedColors[sIdx]!;
    const linePoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const linePath = getSmoothBezierPath(pts);
    const areaPath = getAreaPath(pts, 100);
    const firstX = pts[0]?.x ?? 0;
    const lastX = pts[pts.length - 1]?.x ?? 100;
    const areaPoints = pts.length === 0 ? '' : `${firstX},100 ${linePoints} ${lastX},100`;
    return {
      key: `series-line-${sIdx}`,
      gradientId: `chart-line-grad-${sIdx}`,
      seriesIndex: sIdx,
      seriesName: seriesNames?.[sIdx],
      muted: isMuted,
      linePoints,
      areaPoints,
      linePath,
      areaPath,
      strokeClass: colors.strokeClass,
      fillClass: colors.fillClass,
      textClass: colors.textClass,
      strokeStyle: colors.strokeStyle,
      fillStyle: colors.fillStyle,
    };
  });

  const points = rawRows.map((r, i) => {
    const inWindow = i >= winStart && i < winEnd;
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const x = toX(i);
    const primaryVal = vals[0] ?? 0;
    const y = 100 - Math.min(100, Math.max(0, (primaryVal / scaleMax) * 100));
    let minY = 100;
    let topColorClass = resolvedColors[0]!.bgClass;
    let topColorStyle = resolvedColors[0]!.bgStyle;
    const valuesList = vals.map((v, sIdx) => {
      const isMuted = mutedSet.has(sIdx);
      const colors = resolvedColors[sIdx] ?? resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill);
      const valY = isMuted ? 100 : 100 - Math.min(100, Math.max(0, (v / scaleMax) * 100));
      if (!isMuted && valY <= minY) {
        minY = valY;
        topColorClass = colors.bgClass;
        topColorStyle = colors.bgStyle;
      }
      const sName = seriesNames?.[sIdx];
      const seriesLabel = sName || `Series ${sIdx + 1}`;
      const fallback = vals.length > 1 || sName
        ? `${r.label} • ${seriesLabel}: ${fmtVal(v)}`
        : `${r.label}: ${fmtVal(v)}`;
      const pct = total > 0 ? Math.round((v / total) * 100) : 0;
      return {
        key: `${r.label || i}-val-${sIdx}`,
        value: v,
        displayValue: fmtVal(v),
        showDataLabel: inWindow && !isMuted && !(hideZeroDataLabels && v === 0),
        muted: isMuted || !inWindow,
        inWindow,
        x,
        y: valY,
        seriesIndex: sIdx,
        seriesName: sName,
        colorClass: colors.bgClass,
        bgStyle: colors.bgStyle,
        tooltipText: resolveChartTooltip(
          r.tooltip,
          formatTooltip,
          { label: r.label, value: v, pointIndex: i, seriesIndex: sIdx, seriesName: sName, total, percentage: pct },
          fallback
        ),
      };
    });
    return {
      key: `pt-${i}`,
      label: r.label,
      value: primaryVal,
      displayValue: fmtVal(primaryVal),
      showDataLabel: inWindow && !(hideZeroDataLabels && primaryVal === 0),
      inWindow,
      x,
      y,
      minY,
      tooltipBottom: Math.min(68, Math.max(4, 100 - minY)),
      topColorClass,
      topColorStyle,
      colWidth,
      sharedTooltip: buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, formatValue, defaultTooltipBg, mutedSet, resolvedColors),
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: primaryVal, pointIndex: i, seriesIndex: 0, seriesName: seriesNames?.[0], total },
        vals.length > 1
          ? `${r.label}: ${vals.map((v, idx) => `${seriesNames?.[idx] || `S${idx + 1}`} ${fmtVal(v)}`).join(' • ')}`
          : `${r.label}: ${fmtVal(primaryVal)}`
      ),
      valuesList,
    };
  });

  return {
    lines,
    points,
    dots: points.flatMap((p) => p.valuesList),
    linePoints: lines[0]?.linePoints ?? '',
    areaPoints: lines[0]?.areaPoints ?? '',
    max,
    total,
  };
}

export function getChartPieState(
  data?: ChartPt[],
  innerRadius = 0,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const rows = data || [];
  const ringRadius = innerRadius > 0 && innerRadius < 50 ? (50 + innerRadius) / 2 : 25;
  const ringWidth = innerRadius > 0 && innerRadius < 50 ? 50 - innerRadius : 50;
  const circumference = 2 * Math.PI * ringRadius;
  const total = rows.reduce((sum, r) => sum + (r.value ?? 0), 0);
  const hotspotRadius = innerRadius > 0 && innerRadius < 50 ? ringRadius : 28;
  const fmtVal = (v: number) => (typeof formatValue === 'function' ? formatValue(v) : String(v));
  let running = 0;
  const slices = rows.map((r, i) => {
    const val = r.value ?? 0;
    const fraction = total > 0 ? val / total : 0;
    const len = fraction * circumference;
    const offset = -running * circumference;
    const midFraction = running + fraction / 2;
    running += fraction;
    const angle = midFraction * 2 * Math.PI - Math.PI / 2;
    const pct = total > 0 ? Math.round(fraction * 100) : 0;
    const hx = 50 + hotspotRadius * Math.cos(angle);
    const hy = 50 + hotspotRadius * Math.sin(angle);
    return {
      key: `slice-${i}`,
      label: r.label,
      value: val,
      displayValue: fmtVal(val),
      fraction,
      percentage: pct,
      dashArray: `${len} ${circumference - len}`,
      dashOffset: String(offset),
      seriesIndex: i % 5,
      left: `${hx.toFixed(1)}%`,
      top: `${hy.toFixed(1)}%`,
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: val, total, percentage: pct, seriesIndex: i },
        `${r.label}: ${fmtVal(val)} (${pct}%)`
      ),
    };
  });
  return { ringRadius, ringWidth, slices, total, displayTotal: fmtVal(total) };
}

export function getChartHorizontalBarState(
  data?: ChartPt[],
  defaultColorClass = 'kd:bg-chart-series-1',
  maxScale = 100,
  valueSuffix = '%',
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false
) {
  const rawRows = data || [];
  let max = 0;
  let total = 0;
  let maxSeriesCount = 1;
  for (const r of rawRows) {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    if (vals.length > maxSeriesCount) maxSeriesCount = vals.length;
    for (const v of vals) {
      if (v > max) max = v;
      total += v;
    }
  }
  const scaleMax = maxScale > 0 ? Math.max(max, maxScale) : (max > 0 ? max : 100);
  const fmtVal = (v: number) => (typeof formatValue === 'function' ? formatValue(v) : `${v}${valueSuffix}`);
  const defaultFill = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:fill-') : 'kd:fill-chart-series-1';
  const defaultStroke = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:stroke-') : 'kd:stroke-chart-series-1';
  const colorCount = Math.max(maxSeriesCount, rawRows.length);
  const resolvedColors = Array.from({ length: colorCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill)
  );
  const primaryColors = resolvedColors[0]!;
  const emptyMuted = new Set<number>();
  const rows = rawRows.map((r, idx) => {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const val = vals[0] ?? 0;
    const pct = scaleMax <= 0 || val <= 0 ? 0 : Math.min(100, Math.round((val / scaleMax) * 100));
    const sharePct = total <= 0 || val <= 0 ? 0 : Math.max(2, Math.round((val / total) * 100));
    const displayValue = fmtVal(val);
    const bars = vals.map((v, sIdx) => {
      const bPct = scaleMax <= 0 || v <= 0 ? 0 : Math.min(100, Math.round((v / scaleMax) * 100));
      const colors = resolvedColors[sIdx]!;
      const sName = seriesNames?.[sIdx];
      const bDisplay = fmtVal(v);
      return {
        key: `${r.label || idx}-hbar-${sIdx}`,
        value: v,
        displayValue: bDisplay,
        showDataLabel: !(hideZeroDataLabels && v === 0),
        width: `${bPct}%`,
        seriesIndex: sIdx,
        seriesName: sName,
        colorClass: colors.bgClass,
        colorStyle: colors.bgStyle,
        tooltipText: resolveChartTooltip(
          r.tooltip,
          formatTooltip,
          { label: r.label, value: v, total, percentage: bPct, seriesIndex: sIdx, seriesName: sName },
          vals.length > 1 || sName ? `${r.label} • ${sName || `Series ${sIdx + 1}`}: ${bDisplay}` : `${r.label}: ${bDisplay}`
        ),
      };
    });
    return {
      key: `hbar-${idx}`,
      label: r.label,
      value: val,
      displayValue,
      showDataLabel: !(hideZeroDataLabels && val === 0),
      width: `${pct}%`,
      shareWidth: `${sharePct}%`,
      colorClass: primaryColors.bgClass || SERIES_BG[idx % SERIES_BG.length]!,
      colorStyle: primaryColors.bgStyle,
      seriesColorClass: resolvedColors[idx]!.bgClass,
      bars,
      sharedTooltip: buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, fmtVal, defaultColorClass, emptyMuted, resolvedColors),
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: val, total, percentage: pct, seriesIndex: idx, seriesName: seriesNames?.[idx] },
        vals.length > 1
          ? `${r.label}: ${vals.map((v, sIdx) => `${seriesNames?.[sIdx] || `S${sIdx + 1}`} ${fmtVal(v)}`).join(' • ')}`
          : `${r.label}: ${displayValue}`
      ),
    };
  });
  return { rows, max, total };
}

export function getChartScatterState(
  data?: ChartScatterPt[],
  maxX = 100,
  maxY = 100,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false
) {
  const raw = data || [];
  const safeMaxX = maxX > 0 ? maxX : 100;
  const safeMaxY = maxY > 0 ? maxY : 100;
  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const points = raw.map((p, idx) => {
    const sIdx = p.series ?? 0;
    const colors = resolveSeriesColor(seriesColors?.[sIdx] ?? seriesColors?.[idx], sIdx);
    const sName = seriesNames?.[sIdx] ?? seriesNames?.[idx];
    const xPct = Math.min(100, Math.max(0, (p.x / safeMaxX) * 100));
    const yPct = 100 - Math.min(100, Math.max(0, (p.y / safeMaxY) * 100));
    const lbl = p.label || `(${fmtVal(p.x)}, ${fmtVal(p.y)})`;
    return {
      key: `scatter-${idx}`,
      label: lbl,
      x: p.x,
      y: p.y,
      showDataLabel: !(hideZeroDataLabels && p.y === 0),
      left: `${xPct.toFixed(1)}%`,
      top: `${yPct.toFixed(1)}%`,
      seriesIndex: sIdx % SERIES_BG.length,
      seriesName: sName,
      colorClass: colors.bgClass,
      colorStyle: colors.bgStyle,
      tooltipText: resolveChartTooltip(
        p.tooltip,
        formatTooltip,
        { label: lbl, value: p.y, x: p.x, y: p.y, seriesIndex: sIdx, seriesName: sName },
        p.label
          ? `${p.label}${sName ? ` • ${sName}` : ''}: (${fmtVal(p.x)}, ${fmtVal(p.y)})`
          : `${sName || `Series ${(sIdx % SERIES_BG.length) + 1}`}: (${fmtVal(p.x)}, ${fmtVal(p.y)})`
      ),
    };
  });
  return { points, maxX: safeMaxX, maxY: safeMaxY };
}

export function getChartRadarState(
  data?: ChartPt[],
  rings = 3,
  maxScale = 100,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false,
  sharedTooltip = false
) {
  const rows = data || [];
  const n = rows.length;
  if (n < 3) {
    return {
      ringPolygons: [] as Array<{ key: string; points: string }>,
      spokes: [] as Array<{ key: string; x1: number; y1: number; x2: number; y2: number }>,
      axes: [] as Array<{ key: string; label: string; x: number; y: number }>,
      hotspots: [] as Array<{ key: string; left: string; top: string; tooltipText: string; sharedTooltip: SharedChartTooltip }>,
      series: [] as Array<{
        key: string;
        seriesName?: string;
        points: string;
        strokeClass: string;
        fillClass: string;
        strokeStyle?: string;
        fillStyle?: string;
        dots: Array<{ key: string; cx: number; cy: number; fillClass: string; fillStyle?: string; value: number; displayValue: string; showDataLabel: boolean }>;
      }>,
    };
  }
  const cx = 100;
  const cy = 100;
  const rMax = 62;
  const rLabel = 82;
  const safeRings = Math.max(1, rings || 3);
  const safeMax = maxScale > 0 ? maxScale : 100;

  let maxSeriesCount = 1;
  for (const r of rows) {
    if (r.values && r.values.length > maxSeriesCount) maxSeriesCount = r.values.length;
  }

  const angleAt = (i: number) => (2 * Math.PI * i) / n - Math.PI / 2;

  const ringPolygons = Array.from({ length: safeRings }, (_, rIdx) => {
    const radius = (rMax * (rIdx + 1)) / safeRings;
    const pts = rows
      .map((_, i) => {
        const a = angleAt(i);
        return `${(cx + radius * Math.cos(a)).toFixed(1)},${(cy + radius * Math.sin(a)).toFixed(1)}`;
      })
      .join(' ');
    return { key: `ring-${rIdx}`, points: pts };
  });

  const spokes = rows.map((_, i) => {
    const a = angleAt(i);
    return {
      key: `spoke-${i}`,
      x1: cx,
      y1: cy,
      x2: Number((cx + rMax * Math.cos(a)).toFixed(1)),
      y2: Number((cy + rMax * Math.sin(a)).toFixed(1)),
    };
  });

  const axes = rows.map((r, i) => {
    const a = angleAt(i);
    return {
      key: `axis-${i}`,
      label: r.label,
      x: Number((cx + rLabel * Math.cos(a)).toFixed(1)),
      y: Number((cy + rLabel * Math.sin(a)).toFixed(1)),
    };
  });

  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const resolvedColors = Array.from({ length: maxSeriesCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx)
  );
  const emptyMuted = new Set<number>();
  const hotspots = rows.map((r, i) => {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const primaryVal = vals[0] ?? 0;
    const ratio = Math.min(1, Math.max(0, primaryVal / safeMax));
    const a = angleAt(i);
    const hx = cx + rMax * ratio * Math.cos(a);
    const hy = cy + rMax * ratio * Math.sin(a);
    const shared = buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, formatValue, undefined, emptyMuted, resolvedColors);
    const defaultTip = sharedTooltip
      ? formatSharedTooltipText(shared)
      : vals.length > 1
        ? `${r.label}: ${vals.map((v, idx) => `${seriesNames?.[idx] || `S${idx + 1}`} ${fmtVal(v)}`).join(' • ')}`
        : seriesNames?.[0]
          ? `${r.label} • ${seriesNames[0]}: ${fmtVal(primaryVal)}`
          : `${r.label}: ${fmtVal(primaryVal)}`;
    return {
      key: `radar-hotspot-${i}`,
      left: `${(hx / 2).toFixed(1)}%`,
      top: `${(hy / 2).toFixed(1)}%`,
      sharedTooltip: shared,
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: primaryVal, seriesIndex: 0, seriesName: seriesNames?.[0], percentage: Math.round(ratio * 100) },
        defaultTip
      ),
    };
  });

  const series = Array.from({ length: maxSeriesCount }, (_, sIdx) => {
    const colors = resolvedColors[sIdx]!;
    const dots = rows.map((r, i) => {
      const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
      const val = vals[sIdx] ?? 0;
      const ratio = Math.min(1, Math.max(0, val / safeMax));
      const a = angleAt(i);
      return {
        key: `radar-dot-${sIdx}-${i}`,
        cx: Number((cx + rMax * ratio * Math.cos(a)).toFixed(1)),
        cy: Number((cy + rMax * ratio * Math.sin(a)).toFixed(1)),
        fillClass: colors.fillClass,
        fillStyle: colors.fillStyle,
        value: val,
        displayValue: fmtVal(val),
        showDataLabel: !(hideZeroDataLabels && val === 0),
      };
    });
    const points = dots.map((d) => `${d.cx},${d.cy}`).join(' ');
    return {
      key: `radar-series-${sIdx}`,
      seriesName: seriesNames?.[sIdx],
      points,
      strokeClass: colors.strokeClass,
      fillClass: colors.fillClass,
      strokeStyle: colors.strokeStyle,
      fillStyle: colors.fillStyle,
      dots,
    };
  });

  return { ringPolygons, spokes, axes, hotspots, series };
}

export function getChartGaugeState(
  value = 0,
  min = 0,
  max = 100,
  customTooltip?: string | ((ctx: ChartTooltipContext) => string),
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const num = Number(value);
  const safeVal = Number.isFinite(num) ? num : 0;
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : 100;
  const span = safeMax - safeMin;
  const rawPct = span > 0 ? ((safeVal - safeMin) / span) * 100 : 0;
  const percentage = Math.min(100, Math.max(0, Math.round(rawPct)));
  const radius = 44;
  const arcLen = Math.PI * radius;
  const filledLen = (percentage / 100) * arcLen;
  const displayValue = typeof formatValue === 'function' ? formatValue(percentage) : `${percentage}%`;
  const tooltipText = resolveChartTooltip(
    customTooltip,
    formatTooltip,
    { label: 'Gauge', value: safeVal, total: safeMax, percentage },
    `${safeVal} / ${safeMax} (${percentage}%)`
  );
  return {
    percentage,
    arcPath: 'M 16 58 A 44 44 0 0 1 104 58',
    dashArray: `${filledLen.toFixed(2)} ${arcLen.toFixed(2)}`,
    displayValue,
    minLabel: String(safeMin),
    maxLabel: String(safeMax),
    tooltipText,
  };
}

export function getChartFunnelState(
  data?: ChartPt[],
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const raw = data || [];
  let max = 0;
  let total = 0;
  for (const r of raw) {
    const v = r.value ?? (r.values && r.values[0]) ?? 0;
    if (v > max) max = v;
    total += v;
  }
  const steps = raw.map((r, idx) => {
    const val = r.value ?? (r.values && r.values[0]) ?? 0;
    const pct = max <= 0 || val <= 0 ? 0 : Math.max(6, Math.min(100, Math.round((val / max) * 100)));
    const displayValue = typeof formatValue === 'function' ? formatValue(val) : val.toLocaleString('en-US');
    return {
      key: `funnel-${idx}`,
      label: r.label,
      value: val,
      displayValue,
      width: `${pct}%`,
      colorClass: SERIES_BG[idx % SERIES_BG.length]!,
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: val, total, percentage: pct, seriesIndex: idx },
        `${r.label}: ${displayValue} (${pct}%)`
      ),
    };
  });
  return { steps, max, total };
}

export function getChartWaterfallState(
  data?: ChartWaterfallPt[],
  maxScale?: number,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const raw = data || [];
  let running = 0;
  let maxPeak = 0;

  const computed = raw.map((item, idx) => {
    const val = item.value ?? 0;
    let start = 0;
    let end = val;
    if (idx === 0) {
      start = 0;
      end = val;
      running = val;
    } else if (item.isTotal) {
      start = 0;
      end = val !== 0 ? val : running;
      running = end;
    } else {
      start = running;
      end = running + val;
      running = end;
    }
    const peak = Math.max(Math.abs(start), Math.abs(end));
    if (peak > maxPeak) maxPeak = peak;
    const kind = idx === 0 || item.isTotal ? 'total' : val >= 0 ? 'positive' : 'negative';
    const colorClass =
      kind === 'total'
        ? 'kd:bg-chart-series-1'
        : kind === 'positive'
          ? 'kd:bg-chart-series-2'
          : 'kd:bg-chart-series-4';
    return { item, idx, val, start, end, kind, colorClass };
  });

  const scaleMax = maxScale && maxScale > 0 ? maxScale : Math.max(1, maxPeak);

  const bars = computed.map(({ item, idx, val, start, end, kind, colorClass }) => {
    const low = Math.max(0, Math.min(start, end));
    const span = Math.abs(end - start);
    const bottomPct = Math.min(100, Math.max(0, (low / scaleMax) * 100));
    const heightPct = scaleMax <= 0 || span <= 0 ? 0 : Math.min(100 - bottomPct, Math.max(3, (span / scaleMax) * 100));
    const rawDisp = kind === 'total' ? end : val;
    const displayValue =
      typeof formatValue === 'function'
        ? formatValue(rawDisp)
        : kind === 'total'
          ? String(end)
          : val >= 0
            ? `+${val}`
            : String(val);
    return {
      key: `wf-${idx}`,
      label: item.label,
      value: val,
      displayValue,
      bottom: `${bottomPct.toFixed(1)}%`,
      height: `${heightPct.toFixed(1)}%`,
      kind,
      colorClass,
      tooltipText: resolveChartTooltip(
        item.tooltip,
        formatTooltip,
        { label: item.label, value: rawDisp, total: end, kind },
        kind === 'total' ? `${item.label}: ${displayValue}` : `${item.label}: ${displayValue} (Total: ${end})`
      ),
    };
  });

  return { bars, max: scaleMax, netTotal: running };
}

export interface VirtualWindowItem {
  index: number;
  start: number;
  size: number;
  end: number;
}

export interface VirtualWindowOptions {
  totalItems: number;
  itemHeight?: number;
  itemHeights?: ReadonlyArray<number> | ((index: number) => number);
  offsets?: ReadonlyArray<number>;
  containerHeight: number;
  scrollTop: number;
  overscan?: number;
}

export interface VirtualWindowResult {
  startIndex: number;
  endIndex: number;
  virtualItems: VirtualWindowItem[];
  paddingTop: number;
  paddingBottom: number;
  totalHeight: number;
  clampedScrollTop: number;
}

function binarySearchStartOffset(offsets: ReadonlyArray<number>, targetOffset: number): number {
  let low = 0;
  let high = Math.max(0, offsets.length - 2);
  while (low <= high) {
    const mid = (low + high) >>> 1;
    const endOffset = offsets[mid + 1] ?? 0;
    if (endOffset <= targetOffset) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return Math.min(Math.max(0, low), Math.max(0, offsets.length - 2));
}

export function buildVirtualOffsets(
  totalItems: number,
  itemHeight = 48,
  itemHeights?: ReadonlyArray<number> | ((index: number) => number)
): number[] {
  const offsets: number[] = [0];
  const isFn = typeof itemHeights === 'function';
  const fallbackH = itemHeight > 0 ? itemHeight : 48;
  for (let i = 0; i < totalItems; i++) {
    const rawH = isFn ? (itemHeights as (idx: number) => number)(i) : (itemHeights as ReadonlyArray<number> | undefined)?.[i];
    const h = rawH !== undefined && Number.isFinite(rawH) && rawH > 0 ? rawH : fallbackH;
    offsets.push(offsets[i]! + h);
  }
  return offsets;
}

export function getVirtualWindow(options: VirtualWindowOptions): VirtualWindowResult {
  const { totalItems, itemHeight = 48, itemHeights, offsets: precomputedOffsets, containerHeight, scrollTop, overscan = 3 } = options;
  const safeContainer = Math.max(0, Number.isFinite(containerHeight) ? containerHeight : 0);
  const safeOverscan = Math.max(0, Number.isFinite(overscan) ? Math.floor(overscan) : 3);

  if (totalItems <= 0 || (!itemHeights && !precomputedOffsets && itemHeight <= 0)) {
    return {
      startIndex: 0,
      endIndex: 0,
      virtualItems: [],
      paddingTop: 0,
      paddingBottom: 0,
      totalHeight: 0,
      clampedScrollTop: 0,
    };
  }

  if (precomputedOffsets || itemHeights) {
    const offsets =
      precomputedOffsets && precomputedOffsets.length === totalItems + 1
        ? precomputedOffsets
        : buildVirtualOffsets(totalItems, itemHeight, itemHeights);
    const totalHeight = offsets[totalItems]!;
    const maxScroll = Math.max(0, totalHeight - safeContainer);
    const clampedScrollTop = Math.min(Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0), maxScroll);
    const rawStart = binarySearchStartOffset(offsets, clampedScrollTop);
    const viewportBottom = clampedScrollTop + safeContainer;
    let rawEnd = rawStart;
    while (rawEnd < totalItems && offsets[rawEnd]! < viewportBottom) {
      rawEnd++;
    }
    if (rawEnd <= rawStart) rawEnd = Math.min(totalItems, rawStart + 1);

    const startIndex = Math.max(0, rawStart - safeOverscan);
    const endIndex = Math.min(totalItems, rawEnd + safeOverscan);
    const virtualItems: VirtualWindowItem[] = [];
    for (let index = startIndex; index < endIndex; index++) {
      const start = offsets[index]!;
      const end = offsets[index + 1]!;
      virtualItems.push({ index, start, size: end - start, end });
    }
    const paddingTop = offsets[startIndex]!;
    const paddingBottom = Math.max(0, totalHeight - offsets[endIndex]!);
    return {
      startIndex,
      endIndex,
      virtualItems,
      paddingTop,
      paddingBottom,
      totalHeight,
      clampedScrollTop,
    };
  }

  const totalHeight = totalItems * itemHeight;
  const maxScroll = Math.max(0, totalHeight - safeContainer);
  const clampedScrollTop = Math.min(Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0), maxScroll);
  const rawStart = Math.min(totalItems - 1, Math.floor(clampedScrollTop / itemHeight));
  const visibleCount = safeContainer > 0 ? Math.ceil(safeContainer / itemHeight) : 1;
  const startIndex = Math.max(0, rawStart - safeOverscan);
  const endIndex = Math.min(totalItems, rawStart + visibleCount + safeOverscan);
  const itemCount = Math.max(0, endIndex - startIndex);
  const virtualItems: VirtualWindowItem[] = [];
  for (let i = 0; i < itemCount; i++) {
    const index = startIndex + i;
    const start = index * itemHeight;
    virtualItems.push({ index, start, size: itemHeight, end: start + itemHeight });
  }
  return {
    startIndex,
    endIndex,
    virtualItems,
    paddingTop: startIndex * itemHeight,
    paddingBottom: Math.max(0, (totalItems - endIndex) * itemHeight),
    totalHeight,
    clampedScrollTop,
  };
}

export interface ScrollBottomMetrics {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export function isNearScrollBottom(metrics: ScrollBottomMetrics | null | undefined, threshold = 64): boolean {
  if (!metrics) return false;
  const { scrollTop, scrollHeight, clientHeight } = metrics;
  if (!Number.isFinite(scrollTop) || !Number.isFinite(scrollHeight) || !Number.isFinite(clientHeight)) return false;
  if (scrollHeight <= 0 || clientHeight <= 0) return false;
  const safeThreshold = Math.max(0, Number.isFinite(threshold) ? threshold : 64);
  return scrollHeight - (scrollTop + clientHeight) <= safeThreshold;
}

export function muteSeriesValues<T extends { values?: number[]; value?: number }>(
  data: ReadonlyArray<T>,
  mutedIndices: ReadonlyArray<number>
): T[] {
  const list = data || [];
  const muted = mutedIndices || [];
  if (muted.length === 0) {
    return list.map((d) => ({ ...d, ...(Array.isArray(d.values) ? { values: [...d.values] } : {}) }));
  }
  const mutedSet = new Set(muted);
  return list.map((item, itemIdx) => {
    if (Array.isArray(item.values)) {
      return Object.assign({}, item, { values: item.values.map((v, sIdx) => (mutedSet.has(sIdx) ? 0 : v)) });
    }
    if (typeof item.value === 'number') {
      return Object.assign({}, item, { value: mutedSet.has(itemIdx) ? 0 : item.value });
    }
    return Object.assign({}, item);
  });
}

export function filterActiveSeries<T extends { series?: number }>(
  items: ReadonlyArray<T>,
  mutedIndices: ReadonlyArray<number>
): T[] {
  const list = items || [];
  const muted = mutedIndices || [];
  if (muted.length === 0) return [...list];
  const mutedSet = new Set(muted);
  return list.filter((item, idx) => !mutedSet.has(typeof item.series === 'number' ? item.series : idx));
}

export function computeNiceTicks(maxValue: number, count = 5): { max: number; ticks: number[] } {
  const safeCount = Math.max(2, Math.floor(count || 5));
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    const step = 100 / (safeCount - 1);
    return {
      max: 100,
      ticks: Array.from({ length: safeCount }, (_, i) => Number((100 - i * step).toFixed(4))),
    };
  }
  const rawStep = maxValue / (safeCount - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / mag;
  const niceMult = residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  const step = niceMult * mag;
  const niceMax = Number((step * (safeCount - 1)).toPrecision(12));
  const ticks = Array.from({ length: safeCount }, (_, i) =>
    i === safeCount - 1 ? 0 : Number((niceMax - i * step).toPrecision(12))
  );
  return { max: niceMax, ticks };
}

export interface ChartYScalePoint {
  value?: number;
  values?: number[];
}

export function resolveChartYScale(
  data?: ReadonlyArray<ChartYScalePoint>,
  yTicks?: ReadonlyArray<number>,
  maxValue?: number,
  mutedSeries?: ReadonlyArray<number>,
  zoomRange?: readonly [number, number],
  tickCount = 5
): { yTicks: number[]; maxScale: number } {
  const explicitMax = typeof maxValue === 'number' && Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 0;
  if (Array.isArray(yTicks)) {
    const firstTick = yTicks.length > 0 && typeof yTicks[0] === 'number' && Number.isFinite(yTicks[0]) && yTicks[0] > 0 ? yTicks[0] : 0;
    return {
      yTicks: [...yTicks],
      maxScale: explicitMax || firstTick,
    };
  }
  const rows = data || [];
  const count = rows.length;
  const mutedSet = new Set(mutedSeries || []);
  const [winStart, winEnd] = count > 1 && zoomRange && zoomRange.length >= 2
    ? clampZoomRange(zoomRange, count, 1)
    : [0, count];
  let max = 0;
  for (let i = winStart; i < winEnd; i++) {
    const r = rows[i];
    if (!r) continue;
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    for (let sIdx = 0; sIdx < vals.length; sIdx++) {
      if (mutedSet.has(sIdx)) continue;
      const v = vals[sIdx] ?? 0;
      if (Number.isFinite(v) && v > max) max = v;
    }
  }
  const nice = computeNiceTicks(max, tickCount);
  return {
    yTicks: nice.ticks,
    maxScale: explicitMax || nice.max,
  };
}

export type ChartZoomRange = [number, number];

export function clampZoomRange(
  range: readonly [number, number] | undefined,
  totalCount: number,
  minSpan = 2
): ChartZoomRange {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (total === 0) return [0, 0];
  const safeMin = Math.min(total, Math.max(1, Math.floor(minSpan || 1)));
  if (!range || range.length < 2) return [0, total];
  const rawStart = Number.isFinite(range[0]) ? Math.floor(range[0]) : 0;
  const rawEnd = Number.isFinite(range[1]) ? Math.floor(range[1]) : total;
  let start = Math.max(0, Math.min(rawStart, rawEnd));
  let end = Math.min(total, Math.max(rawStart, rawEnd));
  if (end - start < safeMin) {
    const center = Math.round((start + end) / 2);
    start = Math.max(0, Math.min(total - safeMin, center - Math.floor(safeMin / 2)));
    end = Math.min(total, start + safeMin);
  }
  return [start, end];
}

export function zoomRangeAt(
  range: readonly [number, number] | undefined,
  factor: number,
  anchorRatio = 0.5,
  totalCount = 0,
  minSpan = 2
): ChartZoomRange {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (total === 0) return [0, 0];
  const safeMin = Math.min(total, Math.max(1, Math.floor(minSpan || 1)));
  const [curStart, curEnd] = clampZoomRange(range, total, safeMin);
  const curSpan = curEnd - curStart;
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1;
  let nextSpan = Math.round(curSpan * safeFactor);
  if (safeFactor < 1 && nextSpan >= curSpan && curSpan > safeMin) nextSpan = curSpan - 1;
  if (safeFactor > 1 && nextSpan <= curSpan && curSpan < total) nextSpan = curSpan + 1;
  nextSpan = Math.max(safeMin, Math.min(total, nextSpan));
  const ratio = Number.isFinite(anchorRatio) ? Math.max(0, Math.min(1, anchorRatio)) : 0.5;
  const anchor = curStart + curSpan * ratio;
  let nextStart = Math.round(anchor - nextSpan * ratio);
  nextStart = Math.max(0, Math.min(total - nextSpan, nextStart));
  return [nextStart, nextStart + nextSpan];
}

export function panZoomRange(
  range: readonly [number, number] | undefined,
  deltaItems: number,
  totalCount: number,
  minSpan = 2
): ChartZoomRange {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (total === 0) return [0, 0];
  const [curStart, curEnd] = clampZoomRange(range, total, minSpan);
  const span = curEnd - curStart;
  const shift = Number.isFinite(deltaItems) ? Math.round(deltaItems) : 0;
  const nextStart = Math.max(0, Math.min(total - span, curStart + shift));
  return [nextStart, nextStart + span];
}

export function sliceChartWindow<T>(
  data?: ReadonlyArray<T>,
  range?: readonly [number, number]
): T[] {
  const list = data || [];
  if (!range || range.length < 2 || list.length === 0) return [...list];
  const [start, end] = clampZoomRange(range, list.length, 1);
  return list.slice(start, end);
}

export function getNearestPointIndex(ratio: number, count: number): number {
  const total = Math.floor(count || 0);
  if (total <= 0) return -1;
  if (total === 1) return 0;
  const safeRatio = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
  return Math.round(safeRatio * (total - 1));
}

export interface ChartTooltipAnchor {
  open: boolean;
  text: string;
  x: number;
  y: number;
  left: string;
  top: string;
}

export function getChartTooltipAnchor(
  text: string,
  target?: { getBoundingClientRect?: () => { left: number; top: number; width: number; height: number } } | null,
  container?: { getBoundingClientRect?: () => { left: number; top: number; width: number; height: number } } | null,
  offset = 8
): ChartTooltipAnchor {
  if (!target?.getBoundingClientRect || !container?.getBoundingClientRect) {
    return { open: false, text: '', x: 0, y: 0, left: '0px', top: '0px' };
  }
  const tRect = target.getBoundingClientRect();
  const cRect = container.getBoundingClientRect();
  const x = Math.round(tRect.left - cRect.left + tRect.width / 2);
  const y = Math.round(tRect.top - cRect.top - offset);
  return { open: true, text, x, y, left: `${x}px`, top: `${y}px` };
}

export function getSvgTooltipAnchor(
  text: string,
  cx: number,
  cy: number,
  viewWidth: number,
  viewHeight: number,
  offsetPx = 10
): ChartTooltipAnchor {
  const safeW = viewWidth > 0 ? viewWidth : 100;
  const safeH = viewHeight > 0 ? viewHeight : 100;
  const xPct = Number(((cx / safeW) * 100).toFixed(2));
  const yPct = Number(((cy / safeH) * 100).toFixed(2));
  return {
    open: true,
    text,
    x: cx,
    y: cy,
    left: `${xPct}%`,
    top: offsetPx ? `calc(${yPct}% - ${offsetPx}px)` : `${yPct}%`,
  };
}

export function shouldShowDataLabel(value: number, hideZero?: boolean): boolean {
  return !(hideZero && value === 0);
}

export function getSeriesName(
  seriesNames: ReadonlyArray<string> | undefined,
  index: number,
  fallbackPrefix = 'Series'
): string {
  return seriesNames?.[index] || `${fallbackPrefix} ${index + 1}`;
}

export function isChartZoomed(
  range: readonly [number, number] | undefined,
  totalCount: number
): boolean {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (!range || range.length < 2 || total <= 2) return false;
  const [start, end] = clampZoomRange(range, total, 1);
  return start > 0 || end < total;
}

interface ChartBrushElement {
  _brushActive?: boolean;
  _brushStartRatio?: number;
  _brushCurRatio?: number;
  setAttribute?: (name: string, value: string) => void;
  removeAttribute?: (name: string) => void;
  getBoundingClientRect?: () => { left: number; width: number };
  querySelector?: (selector: string) => { style?: Record<string, string> } | null;
}

function getBrushEventRatio(event: unknown, el: ChartBrushElement): number | null {
  const ev = event as { clientX?: number; touches?: ArrayLike<{ clientX?: number }> };
  const clientX = typeof ev?.clientX === 'number' ? ev.clientX : ev?.touches?.[0]?.clientX;
  const rect = el?.getBoundingClientRect?.();
  if (typeof clientX !== 'number' || !rect || rect.width <= 0) return null;
  return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
}

export function handleChartBrushStart(event: unknown, enabled?: boolean): void {
  if (!enabled) return;
  const ev = event as { button?: number; currentTarget?: ChartBrushElement };
  if (typeof ev?.button === 'number' && ev.button !== 0) return;
  const el = ev?.currentTarget;
  if (!el) return;
  const ratio = getBrushEventRatio(event, el);
  if (ratio === null) return;
  el._brushActive = true;
  el._brushStartRatio = ratio;
  el._brushCurRatio = ratio;
  const box = el.querySelector?.('[data-chart-brush]');
  if (box?.style) {
    box.style.left = `${(ratio * 100).toFixed(2)}%`;
    box.style.width = '0%';
    box.style.opacity = '0';
  }
}

export function handleChartBrushMove(event: unknown, enabled?: boolean): void {
  if (!enabled) return;
  const ev = event as { buttons?: number; currentTarget?: ChartBrushElement };
  const el = ev?.currentTarget;
  if (!el?._brushActive) return;
  if (typeof ev.buttons === 'number' && (ev.buttons & 1) === 0) {
    handleChartBrushCancel(event);
    return;
  }
  const ratio = getBrushEventRatio(event, el);
  if (ratio === null) return;
  el._brushCurRatio = ratio;
  const start = el._brushStartRatio ?? ratio;
  const leftPct = Math.min(start, ratio) * 100;
  const widthPct = Math.abs(ratio - start) * 100;
  if (widthPct >= 1.5) {
    el.setAttribute?.('data-brushing', 'true');
  }
  const box = el.querySelector?.('[data-chart-brush]');
  if (box?.style) {
    box.style.left = `${leftPct.toFixed(2)}%`;
    box.style.width = `${widthPct.toFixed(2)}%`;
    box.style.opacity = widthPct >= 1.5 ? '0.28' : '0';
  }
}

export function handleChartBrushCancel(event: unknown): void {
  const ev = event as { currentTarget?: ChartBrushElement };
  const el = ev?.currentTarget;
  if (!el) return;
  el._brushActive = false;
  el.removeAttribute?.('data-brushing');
  const box = el.querySelector?.('[data-chart-brush]');
  if (box?.style) {
    box.style.width = '0%';
    box.style.opacity = '0';
  }
}

export function handleChartBrushEnd(
  event: unknown,
  enabled?: boolean,
  totalCount = 0,
  currentRange?: readonly [number, number],
  onZoomRangeChange?: (range: ChartZoomRange | undefined) => void
): ChartZoomRange | undefined {
  if (!enabled) return undefined;
  const ev = event as { currentTarget?: ChartBrushElement };
  const el = ev?.currentTarget;
  if (!el?._brushActive) return undefined;
  const endRatio = getBrushEventRatio(event, el) ?? el._brushCurRatio ?? 0;
  const startRatio = el._brushStartRatio ?? endRatio;
  handleChartBrushCancel(event);
  const minR = Math.min(startRatio, endRatio);
  const maxR = Math.max(startRatio, endRatio);
  if (maxR - minR < 0.03 || totalCount <= 2) return undefined;
  const [winStart, winEnd] = clampZoomRange(currentRange, totalCount, 2);
  const winCount = winEnd - winStart;
  if (winCount <= 2) return undefined;
  const idx0 = winStart + getNearestPointIndex(minR, winCount);
  const idx1 = winStart + getNearestPointIndex(maxR, winCount);
  const lo = Math.min(idx0, idx1);
  const hi = Math.max(idx0, idx1);
  const nextRange = clampZoomRange([lo, Math.max(lo + 2, hi + 1)], totalCount, 2);
  if (typeof onZoomRangeChange === 'function') {
    onZoomRangeChange(nextRange);
  }
  return nextRange;
}

/** Screen-reader data table for charts: one row per point, one column per series (or x/y). */
export interface ChartTableInput {
  label?: string;
  value?: number;
  values?: number[];
  x?: number;
  y?: number;
  series?: number;
}

export interface ChartTableModel {
  headers: string[];
  rows: { key: string; label: string; cells: string[] }[];
}

const formatCell = (n: number | undefined): string => (typeof n === 'number' && Number.isFinite(n) ? String(n) : '—');

export function getChartTableModel(data: ChartTableInput[] | undefined, seriesNames?: string[]): ChartTableModel {
  const points = Array.isArray(data) ? data : [];
  if (points.some((p) => typeof p.x === 'number' || typeof p.y === 'number')) {
    return {
      headers: ['Label', 'X', 'Y'],
      rows: points.map((p, i) => ({ key: `${i}`, label: p.label ?? (seriesNames?.[p.series ?? 0] || `Point ${i + 1}`), cells: [formatCell(p.x), formatCell(p.y)] })),
    };
  }
  const width = Math.max(1, ...points.map((p) => (Array.isArray(p.values) ? p.values.length : 1)));
  const headers = ['Label', ...Array.from({ length: width }, (_, i) => seriesNames?.[i] || (width === 1 ? 'Value' : `Series ${i + 1}`))];
  return {
    headers,
    rows: points.map((p, i) => ({
      key: `${i}`,
      label: p.label ?? `Point ${i + 1}`,
      cells: Array.from({ length: width }, (_, s) => formatCell(Array.isArray(p.values) ? p.values[s] : s === 0 ? p.value : undefined)),
    })),
  };
}

export const ICON_PATHS: Record<string, string> = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M20 6 9 17l-5-5',
  checkCircle: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3',
  arrowRight: 'M5 12h14M12 5l7 7-7 7',
  arrowLeft: 'M19 12H5M12 19l-7-7 7-7',
  chevronDown: 'm6 9 6 6 6-6',
  chevronUp: 'm18 15-6-6-6 6',
  chevronsUpDown: 'm7 15 5 5 5-5M7 9l5-5 5 5',
  chevronLeft: 'm15 18-6-6 6-6',
  chevronRight: 'm9 18 6-6-6-6',
  close: 'M18 6 6 18M6 6l12 12',
  search: 'm21 21-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
  clock: 'M12 6v6l4 2M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20Z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
  image: 'M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM21 15l-5-5L5 21',
  video: 'm22 8-6 4 6 4V8ZM14 6H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2Z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  info: 'M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  warning: 'M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
  error: 'm15 9-6 6M9 9l6 6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  menu: 'M3 12h18M3 6h18M3 18h18',
  external: 'M7 17 17 7M7 7h10v10',
  folder: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z',
  circle: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',
  star: 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  truck: 'M10 17h4V5H2v12h3m15 0h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1',
  trash: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  edit: 'M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z',
  copy: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z',
  refresh: 'M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41',
  send: 'm22 2-7 20-4-9-9-4ZM22 2 11 13',
  heart: 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
  mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2Zm18 2-10 7L2 6',
  eye: 'M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  lock: 'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2ZM7 11V7a5 5 0 0 1 10 0v4',
  filter: 'M22 3H2l8 9.46V19l4 2v-8.54L22 3Z',
  share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13',
  loader: 'M21 12a9 9 0 1 1-6.219-8.56',
};

export function getIconPath(name?: string, fallback = 'circle'): string {
  if (!name) return ICON_PATHS[fallback] || ICON_PATHS.circle!;
  if (ICON_PATHS[name]) return ICON_PATHS[name]!;
  const camel = name.replace(/[-_]+([a-zA-Z0-9])/g, (_, c: string) => c.toUpperCase());
  if (ICON_PATHS[camel]) return ICON_PATHS[camel]!;
  const trimmed = name.trim();
  if (/^[Mm]\s*[-+\d.]/.test(trimmed)) return trimmed;
  return ICON_PATHS[fallback] || ICON_PATHS.circle!;
}

export function getToastIconPath(type?: string): string {
  if (type === 'success') return ICON_PATHS.checkCircle!;
  if (type === 'error') return ICON_PATHS.error!;
  if (type === 'warning') return ICON_PATHS.warning!;
  return ICON_PATHS.info!;
}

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

export interface CrumbItem { label: string; href?: string; }
export interface CrumbEntry { key: string; label: string; href: string; isEllipsis: boolean; isCurrent: boolean; originalIndex: number; }

export function getBreadcrumbState(props: { items?: CrumbItem[]; type?: string; showEllipsis?: boolean; maxItems?: number }): CrumbEntry[] {
  const all = props.items || [];
  const total = all.length;
  const rows: CrumbEntry[] = [];
  if (total === 0) return rows;
  let start = 0;
  const end = total - 1;
  let collapsed = false;
  if (props.type === '1') start = total - 1;
  else if (props.type === '2') start = total > 1 ? total - 2 : total - 1;
  else if (props.showEllipsis && total > (props.maxItems || 4)) collapsed = true;
  if (!collapsed) {
    for (let i = start; i <= end; i++) {
      rows.push({ key: `crumb-${i}`, label: all[i]!.label, href: all[i]!.href || '#', isEllipsis: false, isCurrent: i === end, originalIndex: i });
    }
    return rows;
  }
  rows.push({ key: 'crumb-first', label: all[0]!.label, href: all[0]!.href || '#', isEllipsis: false, isCurrent: false, originalIndex: 0 });
  rows.push({ key: 'crumb-ellipsis', label: '...', href: '#', isEllipsis: true, isCurrent: false, originalIndex: -1 });
  for (let i = end - 1; i <= end; i++) {
    rows.push({ key: `crumb-${i}`, label: all[i]!.label, href: all[i]!.href || '#', isEllipsis: false, isCurrent: i === end, originalIndex: i });
  }
  return rows;
}

export function getPaginationState(currentPage = 1, totalPages = 1, getPageAriaLabel?: (page: number) => string) {
  const total = totalPages > 0 ? totalPages : 1;
  const current = Math.min(Math.max(1, currentPage || 1), total);
  const entries = getPaginationEntries(current, total).map((e) => Object.assign({}, e, {
    ariaLabel: e.isEllipsis ? undefined : (typeof getPageAriaLabel === 'function' ? getPageAriaLabel(e.page) : `Page ${e.label}`),
  }));
  return { current, total, canPrev: current > 1, canNext: current < total, entries };
}

export function getStepperStepState(index: number, current = 1, total = 0) {
  const pos = index + 1;
  return {
    isCompleted: pos < current,
    isCurrent: pos === current,
    isLast: index === total - 1,
    stepKey: pos < current ? 'completed' : pos === current ? 'active' : 'upcoming',
    prevCompleted: index < current,
  };
}

export function getProgressState(value = 0, label?: string | ((percentage: number) => string)) {
  const percentage = Math.min(100, Math.max(0, value || 0));
  const resolvedLabel = typeof label === 'function' ? label(percentage) : (label ?? 'Progress');
  return { percentage, barStyle: { width: `${percentage}%` }, resolvedLabel };
}

export function getAvatarState(props: { showStatus?: boolean; status?: string; alt?: string; initialsText?: string }) {
  const baseName = props.alt || props.initialsText || 'Avatar';
  const accessibleName = props.showStatus && props.status ? `${baseName} (${props.status})` : baseName;
  return { accessibleName };
}

export type ListMarkerType =
  | 'dot'
  | 'disc'
  | 'circle'
  | 'square'
  | 'decimal'
  | 'lower-alpha'
  | 'upper-alpha'
  | 'lower-roman'
  | 'upper-roman'
  | 'check'
  | 'dash'
  | 'none';

export type ListDotTone =
  | 'series-1'
  | 'series-2'
  | 'series-3'
  | 'primary'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'muted'
  | 'none';

export type ListSize = 'sm' | 'md' | 'lg';

const ROMAN_PAIRS: ReadonlyArray<readonly [number, string]> = [
  [1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'],
  [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'],
  [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i'],
];

function toAlphaMarker(n: number): string {
  let num = Math.max(1, Math.floor(n));
  let out = '';
  while (num > 0) {
    num -= 1;
    out = String.fromCharCode(97 + (num % 26)) + out;
    num = Math.floor(num / 26);
  }
  return out;
}

function toRomanMarker(n: number): string {
  const num = Math.max(1, Math.floor(n));
  if (num > 3999) return String(num);
  let rem = num;
  let out = '';
  for (const [val, sym] of ROMAN_PAIRS) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

export function formatListMarker(markerType?: ListMarkerType | string, index?: number): string {
  const rawIdx = typeof index === 'number' && Number.isFinite(index) ? Math.max(1, Math.floor(index)) : 1;
  switch (markerType) {
    case 'decimal':
      return `${rawIdx}.`;
    case 'lower-alpha':
      return `${toAlphaMarker(rawIdx)}.`;
    case 'upper-alpha':
      return `${toAlphaMarker(rawIdx).toUpperCase()}.`;
    case 'lower-roman':
      return `${toRomanMarker(rawIdx)}.`;
    case 'upper-roman':
      return `${toRomanMarker(rawIdx).toUpperCase()}.`;
    case 'disc':
      return '•';
    case 'circle':
      return '◦';
    case 'square':
      return '▪';
    case 'dash':
      return '–';
    case 'check':
      return '✓';
    default:
      return '';
  }
}

const DOT_TONE_BG: Record<string, string> = {
  'series-1': 'kd:bg-chart-series-1',
  'series-2': 'kd:bg-chart-series-2',
  'series-3': 'kd:bg-chart-series-3',
  primary: 'kd:bg-primary-default',
  success: 'kd:bg-success-default',
  warning: 'kd:bg-warning-default',
  destructive: 'kd:bg-destructive-default',
  muted: 'kd:bg-foreground-muted',
};

const DOT_TONE_TEXT: Record<string, string> = {
  'series-1': 'kd:text-foreground-default',
  'series-2': 'kd:text-foreground-muted',
  'series-3': 'kd:text-foreground-subtle',
  primary: 'kd:text-primary-default',
  success: 'kd:text-success-default',
  warning: 'kd:text-warning-default',
  destructive: 'kd:text-destructive-default',
  muted: 'kd:text-foreground-muted',
};

export function getListItemState(props: {
  markerType?: ListMarkerType | string;
  marker?: unknown;
  index?: number;
  dotTone?: ListDotTone | string;
  size?: ListSize | string;
}) {
  const markerType = (props.markerType || 'dot') as ListMarkerType;
  const dotTone = (props.dotTone || 'series-1') as ListDotTone;
  const size: ListSize = props.size === 'md' || props.size === 'lg' ? props.size : 'sm';
  const hasCustomMarker = props.marker !== undefined && props.marker !== null && props.marker !== '';
  const isHidden = !hasCustomMarker && (markerType === 'none' || dotTone === 'none');
  const isDot = !hasCustomMarker && !isHidden && markerType === 'dot';
  const isCheck = !hasCustomMarker && !isHidden && markerType === 'check';
  const isOrdered =
    markerType === 'decimal' ||
    markerType === 'lower-alpha' ||
    markerType === 'upper-alpha' ||
    markerType === 'lower-roman' ||
    markerType === 'upper-roman';
  const hasExplicitIndex = typeof props.index === 'number' && Number.isFinite(props.index) && props.index > 0;
  const useCssCounter = !hasCustomMarker && !isHidden && isOrdered && !hasExplicitIndex;
  const markerText = !hasCustomMarker && !isHidden && !isDot ? formatListMarker(markerType, props.index) : '';
  return {
    markerType,
    dotTone,
    size,
    hasCustomMarker,
    isHidden,
    isDot,
    isCheck,
    isOrdered,
    hasExplicitIndex,
    useCssCounter,
    markerText,
    dotBgClass: DOT_TONE_BG[dotTone] || 'kd:bg-chart-series-1',
    toneTextClass: DOT_TONE_TEXT[dotTone] || 'kd:text-foreground-default',
    dotSizeClass: size === 'lg' ? 'kd:h-2.5 kd:w-2.5' : size === 'md' ? 'kd:h-2 kd:w-2' : 'kd:h-1.5 kd:w-1.5',
    titleTextClass: size === 'lg' ? 'kd:text-base' : size === 'md' ? 'kd:text-sm' : 'kd:text-xs',
    rowGapClass: size === 'lg' ? 'kd:gap-3' : size === 'md' ? 'kd:gap-2.5' : 'kd:gap-2',
  };
}

export function getMenuClass(orientation: 'vertical' | 'horizontal' = 'vertical', className = ''): string {
  const base = orientation === 'horizontal' ? 'kd:flex kd:flex-row kd:flex-wrap kd:items-center kd:gap-1' : 'kd:flex kd:w-full kd:flex-col kd:gap-1';
  return className ? `${base} ${className}` : base;
}

export function getMenuButtonClass(opts: {
  variant?: 'primary' | 'muted';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  hasActiveChild?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  className?: string;
}): string {
  const variant = opts.variant || 'muted';
  const size = opts.size || 'md';
  const sizeCls = size === 'sm' ? 'kd:px-2 kd:py-1.5 kd:text-xs' : size === 'lg' ? 'kd:px-3 kd:py-3 kd:text-sm' : 'kd:px-2 kd:py-3 kd:text-sm';
  const alignCls = opts.showLabel === false ? 'kd:justify-center' : 'kd:justify-start';
  const stateCls = opts.disabled ? 'kd:opacity-50 kd:cursor-not-allowed kd:pointer-events-none' : 'kd:cursor-pointer';
  let colorCls: string;
  if (opts.active) {
    colorCls = variant === 'primary'
      ? 'kd:bg-primary-default kd:text-kd-primary-foreground kd:font-medium'
      : 'kd:bg-background-muted kd:text-foreground-default kd:font-medium';
  } else if (opts.hasActiveChild) {
    colorCls = variant === 'primary'
      ? (opts.disabled
        ? 'kd:bg-primary-subtle kd:text-primary-subtle-foreground kd:font-medium'
        : 'kd:bg-primary-subtle kd:text-primary-subtle-foreground kd:font-medium kd:hover:bg-primary-subtle kd:active:bg-background-muted')
      : (opts.disabled
        ? 'kd:bg-background-subtle kd:text-foreground-default kd:font-medium'
        : 'kd:bg-background-subtle kd:text-foreground-default kd:font-medium kd:hover:bg-background-muted kd:active:bg-background-interactive');
  } else if (variant === 'primary') {
    colorCls = opts.disabled
      ? 'kd:font-normal kd:text-foreground-default'
      : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-interactive kd:active:bg-background-muted';
  } else {
    colorCls = opts.disabled
      ? 'kd:font-normal kd:text-foreground-default'
      : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-muted kd:active:bg-background-interactive';
  }
  const base = `kd:flex kd:w-full kd:items-center ${alignCls} kd:gap-2 kd:rounded-kd-lg ${sizeCls} kd:text-left kd:select-none kd:transition-colors kd:motion-reduce:transition-none kd:duration-150 kd:[&>svg]:text-current kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary ${stateCls} ${colorCls}`;
  return opts.className ? `${base} ${opts.className}` : base;
}

export function getMenuBadgeClass(opts: { variant?: 'default' | 'inverse'; active?: boolean; parentVariant?: 'primary' | 'muted'; className?: string }): string {
  const isInverse = opts.variant === 'inverse' || (Boolean(opts.active) && opts.parentVariant === 'primary');
  const colorCls = isInverse ? 'kd:bg-kd-primary-foreground kd:text-foreground-default' : 'kd:bg-primary-default kd:text-foreground-inverse';
  const base = `kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-xl kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:leading-none ${colorCls}`;
  return opts.className ? `${base} ${opts.className}` : base;
}

export function getMenuSubClass(layout: 'inline' | 'dropdown' = 'inline', className = ''): string {
  const base = layout === 'dropdown'
    ? 'kd:absolute kd:left-0 kd:top-full kd:z-40 kd:mt-1 kd:flex kd:min-w-48 kd:flex-col kd:gap-1 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5 kd:shadow-md'
    : 'kd:ml-4 kd:flex kd:flex-col kd:gap-1 kd:border-l kd:border-border-default kd:py-1 kd:pl-2 kd:text-sm kd:text-foreground-default';
  return className ? `${base} ${className}` : base;
}

export function getMenuSafeHref(href?: string, disabled?: boolean): string {
  if (disabled || !href) return '';
  return sanitizeHref(href);
}

export function getMenuSafeRel(target?: string, rel?: string): string | undefined {
  if (rel) return rel;
  return target === '_blank' ? 'noopener noreferrer' : undefined;
}

export interface TableColItem { id: string; label: string; align?: 'left' | 'center' | 'right'; }
export interface TableCellConfig {
  value?: string;
  secondaryValue?: string;
  badgeLabel?: string;
  buttonLabel?: string;
  imageSrc?: string;
  avatarInitials?: string;
  statusLabel?: string;
  href?: string;
  align?: 'left' | 'center' | 'right';
}
export type TableCellInput = string | TableCellConfig;
export interface TableRowItem { id: string; cells: TableCellInput[]; selected?: boolean; }
export interface TableRowCellItem {
  value: string;
  secondaryValue: string;
  badgeLabel: string;
  buttonLabel: string;
  imageSrc: string;
  avatarInitials: string;
  statusLabel: string;
  href: string;
  align: 'left' | 'center' | 'right';
}

export function getTableBodyRowCells(cells: TableCellInput[] = [], columns?: TableColItem[]): TableRowCellItem[] {
  return (cells || []).map((cell, index) => {
    const colAlign = columns?.[index]?.align || 'left';
    if (typeof cell === 'string') {
      return { value: cell, secondaryValue: '', badgeLabel: '', buttonLabel: '', imageSrc: '', avatarInitials: '', statusLabel: '', href: '', align: colAlign };
    }
    return {
      value: cell?.value || '',
      secondaryValue: cell?.secondaryValue || '',
      badgeLabel: cell?.badgeLabel || '',
      buttonLabel: cell?.buttonLabel || '',
      imageSrc: cell?.imageSrc || '',
      avatarInitials: cell?.avatarInitials || '',
      statusLabel: cell?.statusLabel || '',
      href: cell?.href || '',
      align: cell?.align || colAlign,
    };
  });
}

export function getTableState(props: {
  state?: string;
  columns?: TableColItem[];
  rows?: TableRowItem[];
  showNo?: boolean;
  showCheckbox?: boolean;
  pageSizeOptions?: number[];
}) {
  const columns = props.columns || [];
  const rows = props.state === 'empty' ? [] : (props.rows || []);
  const isEmpty = props.state === 'empty' || rows.length === 0;
  const colSpan = Math.max(1, columns.length + (props.showNo ? 1 : 0) + (props.showCheckbox ? 1 : 0));
  const selectedCount = rows.filter((r) => r.selected).length;
  const allSelected = rows.length > 0 && selectedCount === rows.length;
  const indeterminate = selectedCount > 0 && selectedCount < rows.length;
  const pageSizeOptions = props.pageSizeOptions && props.pageSizeOptions.length > 0 ? props.pageSizeOptions : [10, 20, 50];
  return { columns, rows, isEmpty, colSpan, allSelected, indeterminate, pageSizeOptions };
}

/**
 * Headless controller engine (Tier 1). A component is uncontrolled for a key while the
 * consumer leaves that prop `undefined`; passing the prop makes it controlled (Radix
 * convention). Component behaviour lives in small `ControllerSpec`s composed per component
 * and selected at compile time by the `<camelName>Controller` naming convention.
 */
export type ControllerState = Record<string, any>;
export type ControllerSetState = (updater: (prev: ControllerState) => ControllerState) => void;

export interface ControllerContext {
  raw: Record<string, any>;
  resolved: Record<string, any>;
  state: ControllerState;
  update: (patch: ControllerState) => void;
}

export interface ControllerEffectEntry {
  key: string;
  active: boolean;
  deps: readonly unknown[];
  /** Default true: only runs when `el` is a live Element (`nodeType === 1`). */
  needsEl?: boolean;
  run: (el: HTMLElement | null) => void | (() => void);
}

export interface ControllerSpec {
  keys: readonly string[];
  resolve?: (ctx: ControllerContext) => void;
  /** Declarative side-effects managed by host lifecycle (runs after commit, cleans up on dep change/unmount). */
  effects?: (ctx: ControllerContext) => ControllerEffectEntry[];
  /** Releases timers/listeners held in state; hosts and the React adapter call it on unmount. */
  dispose?: (state: ControllerState) => void;
  handlers: (ctx: ControllerContext) => Record<string, (...args: any[]) => void>;
}

const DEFAULT_PREFIXED_KEYS: Record<string, string> = {
  value: 'defaultValue',
  values: 'defaultValues',
  open: 'defaultOpen',
  checked: 'defaultChecked',
  pressed: 'defaultPressed',
  expanded: 'defaultExpanded',
};

let instanceCounter = 0;
const scopedInstanceCounters = new WeakMap<object, number>();

/** Context symbol for opt-in SSR-safe ID scoping (e.g. Svelte 4/5 legacy root layouts). */
export const KD_ID_SCOPE: symbol = Symbol.for('kd.idScope');

/** Creates an isolated scope token for `createInstanceId(prefix, scope)` (e.g. per SSR request). */
export function createIdScope(): object {
  return {};
}

/** Unique per-instance id; when `scope` is provided, counts deterministically per scope (SSR-safe). */
export function createInstanceId(prefix = 'kd', scope?: object | null): string {
  if (scope && typeof scope === 'object') {
    const next = (scopedInstanceCounters.get(scope) ?? 0) + 1;
    scopedInstanceCounters.set(scope, next);
    return `${prefix}-${next}`;
  }
  instanceCounter += 1;
  return `${prefix}-${instanceCounter}`;
}

export function composeControllers(...specs: ControllerSpec[]): ControllerSpec {
  const hasEffects = specs.some((s) => Boolean(s.effects));
  return {
    keys: [...new Set(specs.flatMap((s) => s.keys))],
    resolve: (ctx) => specs.forEach((s) => s.resolve?.(ctx)),
    effects: hasEffects ? (ctx) => specs.flatMap((s) => (s.effects ? s.effects(ctx) : [])) : undefined,
    dispose: (state) => specs.forEach((s) => s.dispose?.(state)),
    handlers: (ctx) => Object.assign({}, ...specs.map((s) => s.handlers(ctx))),
  };
}

export function isDomEventLike(val: unknown): boolean {
  return Boolean(val && typeof val === 'object' && ('target' in val || 'nativeEvent' in val || 'currentTarget' in val));
}

const STORE_EFFECT_KEY = '__kd_store_sub';

function applyStoreSnapshot(rawProps: Record<string, any>, cache: ControllerCache): Record<string, any> {
  const store = rawProps.__store;
  if (!store || typeof store.getSnapshot !== 'function') {
    cache.lastStoreSnap = undefined;
    return rawProps;
  }
  const snap = store.getSnapshot();
  cache.lastStoreSnap = snap;
  const { onAction: _a, onClose: _c, onCancel: _x, onConfirm: _ok, ...snapProps } = snap;
  const { onAction: _oa, onClose: _oc, onCancel: _ox, onConfirm: _ook, ...overProps } = rawProps.__overrides || {};
  return { ...rawProps, ...snapProps, ...overProps };
}

function isDevBuild(): boolean {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return Boolean(proc?.env && proc.env.NODE_ENV !== 'production');
}

function warnControlledSwitch(rawProps: Record<string, any>, state: ControllerState, keys: readonly string[]): void {
  const seen: Record<string, boolean> = state.__controlled || (state.__controlled = {});
  for (const key of keys) {
    const controlled = rawProps[key] !== undefined;
    if (key in seen && seen[key] !== controlled && isDevBuild()) {
      console.warn(`[komerce-design] "${key}" is changing from ${seen[key] ? 'controlled' : 'uncontrolled'} to ${controlled ? 'controlled' : 'uncontrolled'}. Decide between a controlled or uncontrolled value for the lifetime of the component.`);
    }
    seen[key] = controlled;
  }
}

interface ActiveEffectRecord {
  el: HTMLElement | null;
  deps: readonly unknown[];
  cleanup?: () => void;
}

interface ControllerCache {
  handlers: Record<string, (...args: any[]) => void>;
  latest: Record<string, (...args: any[]) => void>;
  /** Consumer callbacks passed through unchanged (not controller handlers). */
  passthrough: Set<string>;
  prevRaw: Record<string, any> | null;
  prevState: ControllerState | null;
  prevStateSnap: Record<string, any> | null;
  prevResolved: Record<string, any> | null;
  effects: Map<string, ActiveEffectRecord>;
  disposed: boolean;
  modalEl: HTMLElement | null;
  lastStoreSnap: unknown;
  storeTickPending: boolean;
}

function sameStateSnap(a: Record<string, any>, b: Record<string, any> | null): boolean {
  if (!b) return false;
  const aKeys = Object.keys(a);
  if (aKeys.length !== Object.keys(b).length) return false;
  return aKeys.every((k) => Object.is(a[k], b[k]));
}

function sameRawInputs(raw: Record<string, any>, prevRaw: Record<string, any> | null): boolean {
  if (!prevRaw) return false;
  const keys = Object.keys(raw);
  if (keys.length !== Object.keys(prevRaw).length) return false;
  return keys.every((k) =>
    (/^on[A-Z]/.test(k) && typeof raw[k] === 'function' && typeof prevRaw[k] === 'function') || Object.is(raw[k], prevRaw[k])
  );
}

function getControllerCache(state: ControllerState): ControllerCache {
  let cache = (state as { __cache?: ControllerCache }).__cache;
  if (!cache) {
    cache = {
      handlers: {},
      latest: {},
      passthrough: new Set(),
      prevRaw: null,
      prevState: null,
      prevStateSnap: null,
      prevResolved: null,
      effects: new Map(),
      disposed: false,
      modalEl: null,
      lastStoreSnap: undefined,
      storeTickPending: false,
    };
    Object.defineProperty(state, '__cache', { value: cache, configurable: true });
  }
  return cache;
}

function sameDeps(a: readonly unknown[], b: readonly unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (!Object.is(a[i], b[i])) return false;
  }
  return true;
}

function safeCallCleanup(fn?: () => void): void {
  if (typeof fn !== 'function') return;
  try { fn(); } catch { /* isolate teardown so remaining effects still clean up */ }
}

/** Specs may precompute a per-render view model under the `snapshot` key (filled in `resolve`); the view can rely on it being present. */
export type ResolvedControllerProps<P> = P & { [K in keyof P & 'snapshot']-?: NonNullable<P[K]> };

export function bindControllerProps<P extends Record<string, any>>(
  props: P,
  state: ControllerState,
  setState: ControllerSetState,
  spec: ControllerSpec
): ResolvedControllerProps<P> {
  const cache = getControllerCache(state);
  const raw = applyStoreSnapshot(props, cache);
  if (cache.prevResolved && cache.prevState === state && sameStateSnap(state, cache.prevStateSnap) && sameRawInputs(raw, cache.prevRaw)) {
    for (const k of Object.keys(raw)) {
      if (/^on[A-Z]/.test(k) && typeof raw[k] === 'function') {
        cache.prevRaw![k] = raw[k];
        if (cache.passthrough.has(k)) cache.latest[k] = raw[k];
      }
    }
    return cache.prevResolved as unknown as ResolvedControllerProps<P>;
  }
  warnControlledSwitch(raw, state, spec.keys);
  const ownedRaw: Record<string, any> = { ...raw };
  const resolved: Record<string, any> = { ...raw };
  for (const key of spec.keys) {
    if (raw[key] !== undefined) continue;
    if (state[key] !== undefined) resolved[key] = state[key];
    else if (DEFAULT_PREFIXED_KEYS[key] && raw[DEFAULT_PREFIXED_KEYS[key]] !== undefined) resolved[key] = raw[DEFAULT_PREFIXED_KEYS[key]];
  }
  const ctx: ControllerContext = {
    raw: ownedRaw,
    resolved,
    state,
    update: (patch) =>
      setState((prev) => {
        const next = { ...prev, ...patch };
        Object.defineProperty(next, '__cache', { value: cache, configurable: true });
        return next;
      }),
  };
  spec.resolve?.(ctx);
  const rawHandlers = spec.handlers(ctx);
  for (const k of Object.keys(rawHandlers)) {
    cache.latest[k] = rawHandlers[k]!;
    cache.passthrough.delete(k);
    rawHandlers[k] = (cache.handlers[k] ||= (...args: any[]) => cache.latest[k]!(...args));
  }
  for (const k of Object.keys(resolved)) {
    if (/^on[A-Z]/.test(k) && typeof resolved[k] === 'function' && !(k in rawHandlers)) {
      cache.latest[k] = resolved[k];
      cache.passthrough.add(k);
      resolved[k] = (cache.handlers[k] ||= (...args: any[]) => cache.latest[k]!(...args));
    }
  }
  const out = { ...resolved, ...rawHandlers };
  cache.prevRaw = ownedRaw;
  cache.prevState = state;
  cache.prevStateSnap = { ...state };
  cache.prevResolved = out;
  return out as unknown as ResolvedControllerProps<P>;
}

export function syncControllerEffects(
  el: unknown,
  raw: Record<string, any>,
  resolved: Record<string, any>,
  state: ControllerState,
  setState: ControllerSetState,
  spec: ControllerSpec
): void {
  const cache = getControllerCache(state);
  const store = raw?.__store;
  const hasStoreSub = Boolean(store && typeof store.subscribeChanges === 'function');
  if (cache.disposed) return;
  if (!spec.effects && !hasStoreSub && !cache.effects.has(STORE_EFFECT_KEY)) return;
  const domEl = el && typeof el === 'object' && (el as { nodeType?: number }).nodeType === 1 ? (el as HTMLElement) : null;
  const bumpStoreTick = () =>
    setState((prev) => {
      const next = { ...prev, __storeTick: (prev.__storeTick || 0) + 1 };
      Object.defineProperty(next, '__cache', { value: cache, configurable: true });
      return next;
    });
  const ctx: ControllerContext = {
    raw,
    resolved,
    state,
    update: (patch) =>
      setState((prev) => {
        const next = { ...prev, ...patch };
        Object.defineProperty(next, '__cache', { value: cache, configurable: true });
        return next;
      }),
  };
  const entries: ControllerEffectEntry[] = spec.effects ? [...spec.effects(ctx)] : [];
  if (hasStoreSub) {
    entries.push({
      key: STORE_EFFECT_KEY,
      active: true,
      needsEl: false,
      deps: [store],
      run: () => {
        const unsub = store.subscribeChanges(bumpStoreTick);
        if (typeof store.getSnapshot === 'function' && !Object.is(store.getSnapshot(), cache.lastStoreSnap)) {
          cache.storeTickPending = true;
        }
        return () => {
          if (typeof unsub === 'function') unsub();
        };
      },
    });
  }
  const seen = new Set<string>();
  for (const entry of entries) {
    if (seen.has(entry.key)) throw new Error(`duplicate effect key "${entry.key}" in controller spec`);
    seen.add(entry.key);
  }
  for (const [key, rec] of [...cache.effects.entries()].reverse()) {
    if (!seen.has(key)) {
      safeCallCleanup(rec.cleanup);
      cache.effects.delete(key);
    }
  }
  const toRun: Array<{ entry: ControllerEffectEntry; targetEl: HTMLElement | null }> = [];
  for (const entry of entries) {
    const needsEl = entry.needsEl !== false;
    const shouldRun = Boolean(entry.active) && (!needsEl || domEl !== null);
    const prev = cache.effects.get(entry.key);
    if (!shouldRun) {
      if (prev) {
        safeCallCleanup(prev.cleanup);
        cache.effects.delete(entry.key);
      }
      continue;
    }
    const targetEl = needsEl ? domEl : null;
    if (prev && prev.el === targetEl && sameDeps(prev.deps, entry.deps)) continue;
    if (prev) {
      safeCallCleanup(prev.cleanup);
      cache.effects.delete(entry.key);
    }
    toRun.push({ entry, targetEl });
  }
  for (const { entry, targetEl } of toRun) {
    const cleanup = entry.run(domEl);
    cache.effects.set(entry.key, {
      el: targetEl,
      deps: [...entry.deps],
      cleanup: typeof cleanup === 'function' ? cleanup : undefined,
    });
  }
  if (cache.storeTickPending) {
    cache.storeTickPending = false;
    bumpStoreTick();
  }
}

export function disposeController(state: ControllerState, spec: ControllerSpec): void {
  const cache = (state as { __cache?: ControllerCache }).__cache;
  if (cache) {
    if (cache.disposed) return;
    cache.disposed = true;
    for (const rec of [...cache.effects.values()].reverse()) safeCallCleanup(rec.cleanup);
    cache.effects.clear();
  }
  if (spec.dispose) {
    try { spec.dispose(state); } catch { /* isolate teardown */ }
  }
}

/** StrictMode/React remount: a disposed controller is re-armed explicitly; plain syncs never revive it. */
export function reviveController(state: ControllerState): void {
  const cache = (state as { __cache?: ControllerCache }).__cache;
  if (cache) cache.disposed = false;
}

export function floatingOutsideEffect(
  resolved: Record<string, any>,
  extraDeps: readonly unknown[] = []
): ControllerEffectEntry {
  const active = Boolean(resolved.open) && !resolved.disabled;
  return {
    key: 'floating-outside',
    active,
    deps: [active, ...extraDeps],
    run: (el) => {
      if (!el) return;
      const stopFloating = attachFloating(el);
      const stopOutside = registerClickOutside(el, () => resolved.onOpenChange?.(false));
      return () => {
        stopOutside();
        stopFloating();
      };
    },
  };
}

export const valueField: ControllerSpec = {
  keys: ['value'],
  handlers: ({ raw, update }) => ({
    onValueChange: (val: any) => { update({ value: val }); raw.onValueChange?.(val); },
    onChange: (val: any) => {
      if (isDomEventLike(val)) { raw.onChange?.(val); return; }
      update({ value: val });
      raw.onChange?.(val);
      raw.onValueChange?.(val);
    },
  }),
};

export const checkedField: ControllerSpec = {
  keys: ['checked'],
  resolve: ({ raw, resolved, state }) => {
    if (raw.checked === undefined && typeof raw.value === 'boolean') {
      state.checked = raw.value;
      resolved.checked = raw.value;
    } else if (raw.checked === undefined && state.checked === undefined && typeof resolved.value === 'boolean') {
      resolved.checked = resolved.value;
    }
  },
  handlers: ({ raw, update }) => ({
    onCheckedChange: (checked: boolean) => { update({ checked }); raw.onCheckedChange?.(checked); raw.onValueChange?.(checked); },
  }),
};

export const pressedField: ControllerSpec = {
  keys: ['pressed'],
  handlers: ({ raw, update }) => ({
    onPressedChange: (pressed: boolean) => { update({ pressed }); raw.onPressedChange?.(pressed); },
  }),
};

export const openField: ControllerSpec = {
  keys: ['open'],
  handlers: ({ raw, update }) => ({
    onOpenChange: (open: boolean) => { update({ open }); raw.onOpenChange?.(open); if (!open) raw.onBlur?.(); },
  }),
};

export const dismissField: ControllerSpec = {
  keys: ['open'],
  handlers: ({ raw, update }) => ({
    onCancel: () => { update({ open: false }); raw.onCancel?.(); raw.onClose?.(); raw.onOpenChange?.(false); },
    onConfirm: () => { update({ open: false }); raw.onConfirm?.(); raw.onOpenChange?.(false); },
    onClose: () => { update({ open: false }); raw.onClose?.(); raw.onOpenChange?.(false); },
  }),
};

export const inputTextController: ControllerSpec = {
  ...valueField,
  resolve: ({ resolved }) => { resolved.snapshot = getInputState(resolved); },
};
export const inputTextAreaController = inputTextController;
export const inputOTPController: ControllerSpec = {
  ...valueField,
  resolve: ({ resolved }) => { resolved.snapshot = getOtpState(resolved); },
};
export const sliderController: ControllerSpec = {
  ...valueField,
  resolve: ({ resolved }) => { resolved.snapshot = getSliderState(resolved); },
};
export const checkboxController = /* @__PURE__ */ composeControllers(valueField, checkedField);
export const switchButtonController = /* @__PURE__ */ composeControllers(valueField, checkedField);
export const toggleController = /* @__PURE__ */ composeControllers(valueField, pressedField);
export const toggleGroupController = /* @__PURE__ */ composeControllers(valueField, pressedField);
function resolveTooltipAnchor(el: HTMLElement): HTMLElement {
  return (el.matches?.('[data-floating-anchor]') ? el : el.querySelector?.('[data-floating-anchor]') as HTMLElement | null) ?? el;
}

function resolveDialogModalEl(el: HTMLElement | null, state: ControllerState): HTMLElement | null {
  const cache = getControllerCache(state);
  const found = el
    ? ((el.matches?.('[aria-modal="true"]') ? el : el.querySelector?.('[aria-modal="true"]')) as HTMLElement | null)
    : null;
  if (found) {
    cache.modalEl = found;
    return found;
  }
  if (cache.modalEl && cache.modalEl.isConnected !== false) return cache.modalEl;
  cache.modalEl = null;
  return null;
}

/** Escape hides a hover/focus tooltip until the pointer leaves or focus moves (WAI-ARIA tooltip pattern). */
export const tooltipDismissField: ControllerSpec = {
  keys: ['dismissed'],
  handlers: ({ raw, update }) => ({
    onDismissChange: (dismissed: boolean) => { update({ dismissed }); raw.onDismissChange?.(dismissed); },
  }),
  effects: ({ resolved }) => {
    const isOpen = resolved.open === true && !resolved.dismissed;
    return [
      {
        key: 'tooltip-lifecycle',
        active: true,
        deps: [],
        run: (el) => {
          if (!el) return;
          const anchorEl = resolveTooltipAnchor(el);
          return () => detachFloating(anchorEl);
        },
      },
      {
        key: 'tooltip-floating',
        active: true,
        deps: [isOpen, resolved.trigger, resolved.position, resolved.align, resolved.anchor, resolved.focusable],
        run: (el) => {
          if (!el) return;
          setFloatingTriggerState(
            resolveTooltipAnchor(el),
            { open: isOpen, anchor: resolved.anchor, forceUpdate: isOpen },
            { floatingSelector: '[role="tooltip"][data-floating]' }
          );
        },
      },
      {
        key: 'tooltip-outside',
        active: isOpen && resolved.trigger === 'click',
        deps: [isOpen, resolved.trigger],
        run: (el) => {
          if (!el) return;
          return registerClickOutside(resolveTooltipAnchor(el), () => resolved.onOpenChange?.(false));
        },
      },
    ];
  },
};

export const dialogDismissField: ControllerSpec = {
  keys: ['open'],
  effects: ({ resolved, state }) => {
    const isOpen = Boolean(resolved.open);
    return [
      {
        key: 'dialog-modal-trap',
        active: isOpen,
        deps: [isOpen, Boolean(resolved.inline), resolved.lockScroll !== false, resolved.role],
        run: (el) => {
          const modalEl = resolveDialogModalEl(el, state);
          if (!modalEl) return;
          const layer = (modalEl.closest?.('[data-modal-layer]') as HTMLElement | null) ?? modalEl;
          // Read the opener before the rest of the page goes inert: inert blurs it.
          const opener = modalEl.ownerDocument?.activeElement ?? null;
          const stopLayer = resolved.inline
            ? () => {}
            : openModalLayer(layer, { portal: true, lockScroll: resolved.lockScroll !== false });
          const stopTrap = createFocusTrap(modalEl, { returnFocus: opener });
          return () => {
            // Lift inert first; focusing an element that is still inert does nothing.
            stopLayer();
            stopTrap();
            getControllerCache(state).modalEl = null;
          };
        },
      },
      {
        key: 'dialog-aria',
        active: isOpen,
        deps: [isOpen, resolved.id],
        run: (el) => {
          const modalEl = resolveDialogModalEl(el, state);
          if (modalEl) syncDialogAria(modalEl, resolved.id);
        },
      },
    ];
  },
  handlers: ({ raw, update }) => ({
    onCancel: () => {
      if (raw.preventClose) return;
      update({ open: false });
      raw.onCancel?.();
      raw.onClose?.();
      raw.onOpenChange?.(false);
    },
    onConfirm: () => {
      update({ open: false });
      raw.onConfirm?.();
      raw.onOpenChange?.(false);
    },
    onClose: () => {
      if (raw.preventClose) return;
      update({ open: false });
      raw.onClose?.();
      raw.onOpenChange?.(false);
    },
  }),
};

export const tooltipController = /* @__PURE__ */ composeControllers(openField, tooltipDismissField);
export const dialogController = /* @__PURE__ */ composeControllers(openField, dialogDismissField);

export const expandedField: ControllerSpec = {
  keys: ['expanded'],
  handlers: ({ raw, resolved, update }) => ({
    onExpandedChange: (expanded: boolean) => {
      if (raw.disabled) return;
      const next = Boolean(expanded);
      update({ expanded: next });
      raw.onExpandedChange?.(next);
    },
    onClick: () => {
      if (raw.disabled) return;
      if (raw.hasSubmenu) {
        const next = !resolved.expanded;
        update({ expanded: next });
        raw.onExpandedChange?.(next);
      }
      raw.onClick?.();
    },
  }),
};

export const menuItemController = expandedField;
export const menuSubItemController = expandedField;

/** Selection, paging and sorting specs shared by dropdowns, radios, tables and charts. */
export const radioField: ControllerSpec = {
  keys: ['checked'],
  handlers: ({ raw, update }) => ({
    onValueChange: (val: any) => { update({ value: val, checked: true }); raw.onValueChange?.(val); },
    onChange: (val: any) => {
      if (isDomEventLike(val)) { raw.onChange?.(val); return; }
      update({ value: val, checked: true });
      raw.onChange?.(val);
      raw.onValueChange?.(val);
    },
  }),
};

function dedupeValues(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  for (const item of arr) {
    const s = String(item ?? '');
    if (s !== '' && !out.includes(s)) out.push(s);
  }
  return out;
}

export function syncDropdownSearchFilter(
  listboxOrId: unknown,
  query: string,
  filterLocal = true
): number {
  if (filterLocal === false) return -1;
  const listbox =
    typeof listboxOrId === 'string'
      ? typeof document !== 'undefined' && listboxOrId
        ? document.getElementById(listboxOrId)
        : null
      : (listboxOrId as { querySelectorAll?: (sel: string) => ArrayLike<any> } | null);
  if (!listbox || typeof listbox.querySelectorAll !== 'function') return -1;
  const q = (query || '').trim().toLowerCase();
  let visible = 0;
  const nodes = Array.from(listbox.querySelectorAll('[role="option"]'));
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const text = (el.textContent || '').trim().toLowerCase();
    const val = (el.getAttribute?.('data-value') || '').trim().toLowerCase();
    const match = q === '' || text.includes(q) || (val !== '' && val.includes(q));
    el.hidden = !match;
    if (el.style) el.style.display = match ? '' : 'none';
    if (match) visible += 1;
  }
  return visible;
}

function scheduleDropdownFilter(resolved: Record<string, any>, query: string): void {
  if (resolved.filterLocal === false || !resolved.id) return;
  const listboxId = `${resolved.id}-listbox`;
  syncDropdownSearchFilter(listboxId, query, true);
  if (typeof queueMicrotask === 'function') {
    queueMicrotask(() => syncDropdownSearchFilter(listboxId, query, true));
  }
}

export const searchSelectField: ControllerSpec = {
  keys: ['values', 'searchQuery', 'searchValue'],
  resolve: ({ resolved }) => {
    if (resolved.multiple && !Array.isArray(resolved.values)) resolved.values = [];
    resolved.snapshot = getDropdownState(resolved);
  },
  effects: ({ resolved }) => [
    floatingOutsideEffect(resolved),
    {
      key: 'chip-overflow',
      active: true,
      deps: [],
      run: (el) => (el ? observeDropdownChipOverflow(el) : undefined),
    },
  ],
  handlers: ({ raw, resolved, update }) => ({
    onOpenChange: (open: boolean) => {
      update({ open, ...(!open ? { searchQuery: '', searchValue: '' } : {}) });
      scheduleDropdownFilter(resolved, open ? String(resolved.searchQuery || '') : '');
      raw.onOpenChange?.(open);
      if (!open) raw.onBlur?.();
    },
    onSearchChange: (query: string) => {
      update({ searchQuery: query, searchValue: query });
      scheduleDropdownFilter(resolved, query);
      raw.onSearchChange?.(query);
    },
    onSelect: (val: any) => {
      if (isDomEventLike(val)) { raw.onSelect?.(val); return; }
      if (resolved.multiple) {
        const current = dedupeValues(resolved.values);
        const strVal = String(val ?? '');
        const exists = current.includes(strVal);
        let nextValues: string[];
        if (exists) {
          nextValues = current.filter((v) => v !== strVal);
        } else {
          const max = typeof resolved.maxSelected === 'number' && resolved.maxSelected > 0 ? resolved.maxSelected : 0;
          if (max > 0 && current.length >= max) return;
          nextValues = [...current, strVal];
        }
        const shouldClose = resolved.closeOnSelect === true;
        update({ values: nextValues, ...(shouldClose ? { open: false, searchQuery: '', searchValue: '' } : {}) });
        if (shouldClose) scheduleDropdownFilter(resolved, '');
        raw.onSelect?.(strVal);
        raw.onValuesChange?.(nextValues);
        if (shouldClose) raw.onOpenChange?.(false);
        return;
      }
      const shouldClose = resolved.closeOnSelect !== false;
      update({ value: val, ...(shouldClose ? { open: false, searchQuery: '', searchValue: '' } : {}) });
      if (shouldClose) scheduleDropdownFilter(resolved, '');
      raw.onSelect?.(val);
      raw.onValueChange?.(val);
      if (shouldClose) raw.onOpenChange?.(false);
    },
    onRemoveValue: (val: string) => {
      const current = dedupeValues(resolved.values);
      const strVal = String(val ?? '');
      const nextValues = current.filter((v) => v !== strVal);
      update({ values: nextValues });
      raw.onValuesChange?.(nextValues);
    },
  }),
};

export const tableRowCheckField: ControllerSpec = {
  keys: ['checked'],
  handlers: ({ raw, update }) => ({
    onCheckedChange: (checked: boolean) => { update({ checked }); raw.onCheckedChange?.(checked); },
    onSelect: (val: any, checked?: boolean) => {
      if (typeof checked === 'boolean') update({ checked });
      raw.onSelect?.(val, checked);
    },
  }),
};

export const tableRowExpandField: ControllerSpec = {
  keys: ['expanded'],
  handlers: ({ raw, resolved, update }) => ({
    onToggle: () => {
      const next = !resolved.expanded;
      update({ expanded: next });
      raw.onToggle?.();
      raw.onExpandedChange?.(next);
    },
    onExpandedChange: (expanded: boolean) => {
      update({ expanded });
      raw.onExpandedChange?.(expanded);
    },
  }),
};

export const pageField: ControllerSpec = {
  keys: ['currentPage', 'pageSize'],
  handlers: ({ raw, update }) => ({
    onPageChange: (page: number) => { update({ currentPage: page }); raw.onPageChange?.(page); },
    onPageSizeChange: (size: number) => { update({ pageSize: size, currentPage: 1 }); raw.onPageSizeChange?.(size); },
  }),
};

export const sortField: ControllerSpec = {
  keys: ['sortDirection'],
  handlers: ({ raw, resolved, update }) => ({
    onSort: () => {
      const cur = resolved.sortDirection || 'none';
      update({ sortDirection: cur === 'asc' ? 'desc' : cur === 'desc' ? 'none' : 'asc' });
      raw.onSort?.();
    },
  }),
};

export const zoomField: ControllerSpec = {
  keys: ['zoomRange'],
  handlers: ({ raw, update }) => ({
    onZoomRangeChange: (range: any) => { update({ zoomRange: range }); raw.onZoomRangeChange?.(range); },
  }),
};

export const radioButtonController = /* @__PURE__ */ composeControllers(valueField, radioField);
export const inputDropdownController = /* @__PURE__ */ composeControllers(valueField, openField, searchSelectField);
export const tableCheckboxHeaderCellController = /* @__PURE__ */ composeControllers(checkedField, tableRowCheckField);
export const tableCheckboxBodyCellController = /* @__PURE__ */ composeControllers(checkedField, tableRowCheckField);
export const paginationController = pageField;
export const tableHeaderCellController = sortField;
export const tableExpandCellController = tableRowExpandField;
export interface ChartLineSnapshot {
  yTicks: number[];
  maxScale: number;
  isZoomed: boolean;
  lines: ReturnType<typeof getChartLineState>['lines'];
  dots: ReturnType<typeof getChartLineState>['dots'];
  points: ReturnType<typeof getChartLineState>['points'];
  axisPoints: ReturnType<typeof getChartLineAxisPoints>;
}

const chartLineSnapshotField: ControllerSpec = {
  keys: [],
  resolve: ({ resolved }) => {
    const scale = resolveChartYScale(resolved.data, resolved.yTicks, resolved.maxValue, resolved.mutedSeries, resolved.zoomRange);
    const lineState = getChartLineState(
      resolved.data,
      resolved.strokeClass ?? 'kd:stroke-chart-series-1',
      resolved.fillClass ?? 'kd:fill-chart-series-1',
      scale.maxScale,
      resolved.formatTooltip,
      resolved.formatValue,
      resolved.seriesNames,
      resolved.seriesColors,
      resolved.hideZeroDataLabels,
      resolved.mutedSeries,
      resolved.zoomRange
    );
    const snapshot: ChartLineSnapshot = {
      yTicks: scale.yTicks,
      maxScale: scale.maxScale,
      isZoomed: isChartZoomed(resolved.zoomRange, (resolved.data || []).length),
      lines: lineState.lines,
      dots: lineState.dots,
      points: lineState.points,
      axisPoints: getChartLineAxisPoints(resolved.data, resolved.zoomRange),
    };
    resolved.snapshot = snapshot;
  },
  handlers: () => ({}),
};

export const chartLineController = /* @__PURE__ */ composeControllers(zoomField, chartLineSnapshotField);
export const chartBarController = zoomField;
export const chartWaterfallController = zoomField;

const FILE_COMPANION_KEYS = ['fileName', 'files', 'imageSrc'] as const;

/** Single-file inputs: `fileName` mirrors the value; clearing it also clears the preview. */
export const singleFileField: ControllerSpec = {
  keys: ['fileName', 'files', 'imageSrc'],
  resolve: ({ raw, resolved, state }) => {
    if (raw.value !== undefined) {
      const prevRaw = state.__rawValue;
      state.__rawValue = raw.value;
      if ((prevRaw !== undefined && raw.value !== prevRaw) || (state.value !== undefined && raw.value !== state.value)) {
        delete state.value;
        for (const key of FILE_COMPANION_KEYS) {
          delete state[key];
          if (raw[key] === undefined) delete resolved[key];
        }
      }
    }
    if (!resolved.fileName && typeof resolved.value === 'string' && resolved.value !== '' && raw.fileName === undefined) resolved.fileName = resolved.value;
  },
  handlers: ({ raw, update }) => ({
    onFileNameChange: (name: string) => {
      update({ fileName: name, value: name, ...(name === '' ? { imageSrc: '' } : {}) });
      raw.onFileNameChange?.(name);
      raw.onValueChange?.(name);
    },
    onFilesChange: (files: any[]) => {
      update({ files, ...(files.length === 0 ? { fileName: '', value: '' } : {}) });
      raw.onFilesChange?.(files);
    },
    onRemove: (id?: string) => { update({ fileName: '', value: '', imageSrc: '' }); raw.onRemove?.(id); },
    onPreviewChange: (url: string) => { update({ imageSrc: url }); raw.onPreviewChange?.(url); },
  }),
};

/** Multi-file inputs: the file list is the value. */
export const multiFileField: ControllerSpec = {
  keys: ['files'],
  resolve: ({ raw, resolved, state }) => {
    if (raw.value !== undefined) {
      const prevRaw = state.__rawValue;
      state.__rawValue = raw.value;
      if ((prevRaw !== undefined && raw.value !== prevRaw) || (state.files !== undefined && Array.isArray(raw.value) && raw.value !== state.files)) {
        delete state.files;
        if (raw.files === undefined) resolved.files = Array.isArray(raw.value) ? raw.value : [];
      }
    }
  },
  handlers: ({ raw, update }) => ({
    onFilesChange: (files: any[]) => { update({ files }); raw.onFilesChange?.(files); raw.onValueChange?.(files); },
    onRemove: (id?: string) => { raw.onRemove?.(id); },
  }),
};

export const inputFileInputController = /* @__PURE__ */ composeControllers(valueField, singleFileField, {
  keys: [],
  resolve: ({ resolved }) => { resolved.snapshot = getFileState(resolved); },
  handlers: () => ({}),
});
export const inputFileDropZoneController = /* @__PURE__ */ composeControllers(valueField, singleFileField);
export const inputImageUploaderController = /* @__PURE__ */ composeControllers(valueField, singleFileField);
export const inputMultipleFileUploadController = /* @__PURE__ */ composeControllers(valueField, multiFileField);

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

/** Auto-dismiss timer (paused on hover) and swipe-to-dismiss for Toast; state lives in the controller, not the view. */
type PointerLike = {
  button?: number; buttons?: number; pointerType?: string;
  clientX?: number; clientY?: number; pointerId?: number;
  target?: unknown; currentTarget?: unknown;
};

type ToastBagWithCtx = DragTimerBag & { __ctx?: ControllerContext };

function bagOf(state: ControllerState): ToastBagWithCtx {
  return state.__toastBag || (state.__toastBag = createDragTimerBag());
}

function closeToast(bag: ToastBagWithCtx, direction?: SwipeDirection | null): void {
  const ctx = bag.__ctx;
  if (!ctx) return;
  stopBagTimer(bag);
  if (stopBagDrag(bag)) ctx.raw.onDragStateChange?.(false);
  ctx.update({ open: false, isDragging: false, dragX: 0, dragY: 0, dismissedDir: direction ?? null });
  ctx.raw.onClose?.(direction ?? undefined);
  ctx.raw.onOpenChange?.(false);
}

function finishDrag(bag: ToastBagWithCtx, e: PointerLike | undefined, cancelled: boolean): void {
  const ctx = bag.__ctx;
  if (!bag.isDragging || !ctx) return;
  const hit = endBagDrag(bag, e, ctx.resolved.placement, ctx.resolved.swipeThreshold, cancelled, ctx.resolved.swipeDirections);
  ctx.raw.onDragStateChange?.(false);
  if (hit) {
    closeToast(bag, bag.lastSwipeDirection);
    return;
  }
  ctx.update({ isDragging: false, dragX: 0, dragY: 0 });
  if (cancelled || ctx.resolved.pauseOnHover !== false) {
    resumeBagTimer(bag, ctx.resolved.open, () => closeToast(bag));
  }
}

export const toastDragField: ControllerSpec = {
  keys: ['isDragging', 'dragX', 'dragY', 'dismissedDir'],
  resolve: (ctx) => {
    bagOf(ctx.state).__ctx = ctx;
  },
  effects: (ctx) => {
    const duration = ctx.resolved.duration || 0;
    const isOpen = ctx.resolved.open !== false;
    return [
      {
        key: 'toast-timer',
        active: isOpen && duration > 0,
        needsEl: false,
        deps: [isOpen, duration],
        run: () => {
          const bag = bagOf(ctx.state);
          bag.__ctx = ctx;
          armBagTimer(bag, duration, isOpen, () => closeToast(bag));
          return () => stopBagTimer(bag);
        },
      },
    ];
  },
  dispose: (state) => {
    const bag = state.__toastBag as ToastBagWithCtx | undefined;
    if (bag) {
      const ctx = bag.__ctx;
      stopBagTimer(bag);
      if (stopBagDrag(bag)) ctx?.raw.onDragStateChange?.(false);
      bag.__ctx = undefined;
    }
  },
  handlers: (ctx) => {
    const bag = bagOf(ctx.state);
    const forcedEnd = (ev: unknown, cancelled: boolean) => finishDrag(bag, ev as PointerLike, cancelled);
    return {
      onToastEnter: () => { if (ctx.resolved.pauseOnHover !== false) pauseBagTimer(bag); },
      onToastLeave: () => { if (ctx.resolved.pauseOnHover !== false) resumeBagTimer(bag, ctx.resolved.open, () => closeToast(bag)); },
      onDragStart: (e: PointerLike) => {
        if (startBagDrag(bag, e, ctx.resolved.draggable, forcedEnd)) {
          ctx.raw.onDragStateChange?.(true);
          ctx.update({ isDragging: true, dragX: 0, dragY: 0, dismissedDir: null });
        }
      },
      onDragMove: (e: PointerLike) => {
        if (moveBagDrag(bag, e, forcedEnd)) {
          ctx.update({ dragX: getBagDeltaX(bag), dragY: getBagDeltaY(bag) });
        }
      },
      onDragEnd: (e: PointerLike) => finishDrag(bag, e, false),
      onDragCancel: (e: PointerLike) => finishDrag(bag, e, true),
      onDragLostCapture: (e: PointerLike) => finishDrag(bag, e, true),
    };
  },
};

export const toastController = /* @__PURE__ */ composeControllers(openField, dismissField, toastDragField);

function matchesToasterHotkey(e: KeyboardEvent, hotkey?: string): boolean {
  if (e.key === 'F8') return true;
  const spec = (hotkey || 'Alt+t').toLowerCase();
  const parts = spec.split('+').map((p) => p.trim());
  const key = parts[parts.length - 1] || 't';
  const needAlt = parts.includes('alt');
  const needCtrl = parts.includes('ctrl') || parts.includes('control');
  const needMeta = parts.includes('meta') || parts.includes('cmd');
  const needShift = parts.includes('shift');
  return (
    e.key.toLowerCase() === key &&
    Boolean(e.altKey) === needAlt &&
    Boolean(e.ctrlKey) === needCtrl &&
    Boolean(e.metaKey) === needMeta &&
    Boolean(e.shiftKey) === needShift
  );
}

function ensureToasterHost(ctx: ControllerContext) {
  const overlay = (ctx.raw.controller as ReturnType<typeof createOverlayController> | undefined) || getDefaultOverlayController();
  if (ctx.state.__toasterOverlay !== overlay || !ctx.state.__toasterHost) {
    ctx.state.__toasterHost?.destroy();
    if (ctx.raw.placement) overlay.setToastPlacement(ctx.raw.placement as FloatingPlacement, false);
    const host = createToastHostController(overlay, {
      visibleToasts: ctx.raw.visibleToasts ?? 3,
      expand: Boolean(ctx.raw.expand),
      gapPx: ctx.raw.gap ?? 10,
      maxExpandedViewportPx: ctx.raw.maxHeight ?? 380,
    });
    ctx.state.__toasterOverlay = overlay;
    ctx.state.__toasterHost = host;
  } else {
    if (ctx.raw.placement && ctx.state.__toasterPlacement !== ctx.raw.placement) {
      overlay.setToastPlacement(ctx.raw.placement as FloatingPlacement, false);
    }
    ctx.state.__toasterHost.setOptions({
      visibleToasts: ctx.raw.visibleToasts ?? 3,
      expand: Boolean(ctx.raw.expand),
      gapPx: ctx.raw.gap ?? 10,
      maxExpandedViewportPx: ctx.raw.maxHeight ?? 380,
    });
  }
  ctx.state.__toasterPlacement = ctx.raw.placement;
  return ctx.state.__toasterHost as ReturnType<typeof createToastHostController>;
}

export const toasterController: ControllerSpec = {
  keys: ['regions'],
  resolve: (ctx) => {
    ctx.state.__toasterCtx = ctx;
    const host = ensureToasterHost(ctx);
    const regs = host.getRegions() as FloatingRegion<OverlayToastEntry>[];
    ctx.state.__toasterLastRegions = regs;
    ctx.resolved.regions = regs;
  },
  effects: (ctx) => {
    const host = ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined;
    return [
      {
        key: 'toaster-host-sub',
        active: Boolean(host),
        needsEl: false,
        deps: [host],
        run: () => {
          if (!host) return;
          let init = true;
          let tick = ctx.state.__toasterTick || 0;
          const bump = () => {
            tick += 1;
            ctx.update({ __toasterTick: tick });
          };
          const unsub = host.subscribe(() => {
            if (init) return;
            bump();
          });
          init = false;
          if (!Object.is(host.getRegions(), ctx.state.__toasterLastRegions)) bump();
          return () => {
            if (typeof unsub === 'function') unsub();
          };
        },
      },
      {
        key: 'toaster-window-listeners',
      active: typeof window !== 'undefined' && typeof window.addEventListener === 'function',
      needsEl: false,
      deps: [],
      run: () => {
        const onKeyDown = (e: KeyboardEvent) => {
          const curCtx = ctx.state.__toasterCtx as ControllerContext | undefined;
          const host = ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined;
          if (!curCtx || !host || curCtx.raw.hotkey === false) return;
          if (!matchesToasterHotkey(e, typeof curCtx.raw.hotkey === 'string' ? curCtx.raw.hotkey : undefined)) return;
          const regs = host.getRegions();
          if (regs.length === 0) return;
          e.preventDefault();
          const doc = typeof document !== 'undefined' ? document : null;
          ctx.state.__toasterPrevFocus = doc?.activeElement || null;
          host.setFocused(regs[0]!.placement, true);
          const firstItem = doc?.querySelector?.('[data-toaster-region] [data-toast-item]') || doc?.querySelector?.('[data-toaster-region]');
          focusElementSafely(firstItem);
        };
        const onOutsidePointerDown = (e: Event) => {
          const host = ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined;
          if (!host) return;
          const target = e.target as { closest?: (sel: string) => Element | null } | null;
          if (target && typeof target.closest === 'function' && target.closest('[data-toaster-region]')) return;
          host.collapseAll();
        };
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('pointerdown', onOutsidePointerDown, true);
        return () => {
          window.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('pointerdown', onOutsidePointerDown, true);
        };
      },
    },
    ];
  },
  dispose: (state) => {
    state.__toasterHost?.destroy();
    state.__toasterHost = undefined;
    state.__toasterOverlay = undefined;
    state.__toasterCtx = undefined;
    state.__toasterLastRegions = undefined;
  },
  handlers: (ctx) => ({
    onRegionEnter: (placement: string) => { (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.setHovered(placement, true); },
    onRegionLeave: (placement: string) => { (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.setHovered(placement, false); },
    onRegionFocus: (placement: string) => { (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.setFocused(placement, true); },
    onRegionBlur: (e?: { currentTarget?: HTMLElement | null; relatedTarget?: Node | null }) => {
      const placement = e?.currentTarget?.getAttribute?.('data-toaster-region') || '';
      if (!placement) return;
      if (e?.currentTarget && e?.relatedTarget && typeof e.currentTarget.contains === 'function' && e.currentTarget.contains(e.relatedTarget)) return;
      (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.setFocused(placement, false);
    },
    onRegionKeyDown: (e?: { key?: string; preventDefault?: () => void; currentTarget?: HTMLElement | null; target?: HTMLElement | null }) => {
      const host = ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined;
      const placement = e?.currentTarget?.getAttribute?.('data-toaster-region') || '';
      if (!e?.key || !placement) return;
      if (e.key === 'Escape') {
        host?.setFocused(placement, false);
        host?.setHovered(placement, false);
        focusElementSafely(ctx.state.__toasterPrevFocus);
        ctx.state.__toasterPrevFocus = null;
        return;
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') && e.currentTarget?.querySelectorAll) {
        const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-toast-item]'));
        if (items.length === 0) return;
        const curIdx = items.findIndex((el) => el === e.target || el.contains(e.target as Node));
        const nextIdx = getNextRovingIndex(e.key, curIdx < 0 ? 0 : curIdx, items.length);
        if (nextIdx >= 0 && items[nextIdx]) {
          e.preventDefault?.();
          focusElementSafely(items[nextIdx]);
        }
      }
    },
    onToastDismiss: (payload: string | { id: string; direction?: SwipeDirection | null }) => {
      const id = typeof payload === 'string' ? payload : payload.id;
      const direction = typeof payload === 'string' ? undefined : payload.direction;
      (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.dismiss(id, direction);
    },
    onToastAction: (id: string) => {
      (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.triggerAction(id);
    },
    onToastDragChange: (dragging: boolean) => {
      (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.setDragging(dragging);
    },
    onDismissAll: () => {
      (ctx.state.__toasterHost as ReturnType<typeof createToastHostController> | undefined)?.dismissAll();
    },
  }),
};

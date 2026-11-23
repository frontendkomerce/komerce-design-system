import clsx, { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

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
  const doc = getDoc();
  if (!container || !doc) return () => {};
  const previouslyFocused = doc.activeElement ?? null;
  const initialFocusable = getFocusableElements(container);
  if (initialFocusable.length > 0) {
    if (!container.contains?.(doc.activeElement)) {
      focusElementSafely(initialFocusable[0]);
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
    focusElementSafely(previouslyFocused);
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
  const doc = (element as { ownerDocument?: A11yDocument } | null | undefined)?.ownerDocument ?? getDoc();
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
    onOpenChange?.(false);
    focusElementSafely(
      container.querySelector?.('[aria-haspopup="listbox"]') ??
        container.querySelector?.('[role="combobox"]')
    );
    return;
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
      const doc = getDoc();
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
      );
      if (options.length === 0) return;
      const focusedEl = doc?.activeElement ?? active;
      const currentIdx = focusedEl ? options.indexOf(focusedEl) : -1;
      const isRepeatedSameChar =
        state.buffer.length > 1 && state.buffer.split('').every((ch) => ch === state.buffer[0]);
      const searchFromIdx =
        state.buffer.length > 1 && !isRepeatedSameChar
          ? (currentIdx >= 0 ? currentIdx - 1 : -1)
          : currentIdx;
      const matchIdx = findTypeaheadMatch(options.map(getOptionLabel), state.buffer, searchFromIdx);
      if (matchIdx >= 0 && options[matchIdx]) {
        event.preventDefault?.();
        if (!isOpen) onOpenChange?.(true);
        focusElementSafely(options[matchIdx]);
      }
    }
    return;
  }
  if (!isOpen) {
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault?.();
      onOpenChange?.(true);
    }
    return;
  }
  const listbox = container.querySelector?.('[role="listbox"]');
  if (!listbox || typeof listbox.querySelectorAll !== 'function') return;
  const options = Array.from(
    listbox.querySelectorAll('[role="option"]:not([aria-disabled="true"]), button:not([disabled])')
  );
  if (options.length === 0) return;
  const doc = getDoc();
  const active = doc?.activeElement ?? null;
  const currentIdx = active ? options.indexOf(active) : -1;
  const baseIdx = currentIdx >= 0 ? currentIdx : key === 'ArrowUp' || key === 'End' ? 0 : -1;
  const nextIdx = getNextRovingIndex(key, baseIdx, options.length);
  if (nextIdx >= 0 && options[nextIdx]) {
    event.preventDefault?.();
    focusElementSafely(options[nextIdx]);
  }
}

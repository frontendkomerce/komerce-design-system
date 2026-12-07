import { createFocusTrap, registerClickOutside } from './core-a11y.js';
import { attachFloating, detachFloating, setFloatingTriggerState } from './core-floating-dom.js';
import { openModalLayer, syncDialogAria } from './core-modal.js';
import { getInputState, getOtpState, getSliderState } from './core-views.js';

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

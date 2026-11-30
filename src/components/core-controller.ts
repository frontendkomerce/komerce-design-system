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

export interface ControllerSpec {
  keys: readonly string[];
  resolve?: (ctx: ControllerContext) => void;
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

/** Unique per-instance id for targets without a framework id hook (Vue 2, Svelte, Angular hosts). */
export function createInstanceId(prefix = 'kd'): string {
  instanceCounter += 1;
  return `${prefix}-${instanceCounter}`;
}

export function composeControllers(...specs: ControllerSpec[]): ControllerSpec {
  return {
    keys: [...new Set(specs.flatMap((s) => s.keys))],
    resolve: (ctx) => specs.forEach((s) => s.resolve?.(ctx)),
    dispose: (state) => specs.forEach((s) => s.dispose?.(state)),
    handlers: (ctx) => Object.assign({}, ...specs.map((s) => s.handlers(ctx))),
  };
}

export function isDomEventLike(val: unknown): boolean {
  return Boolean(val && typeof val === 'object' && ('target' in val || 'nativeEvent' in val || 'currentTarget' in val));
}

function applyStoreSnapshot(rawProps: Record<string, any>, state: ControllerState, setState: ControllerSetState): Record<string, any> {
  const store = rawProps.__store;
  if (!store || typeof store.getSnapshot !== 'function') {
    if (state.__unsubStore) {
      state.__unsubStore();
      state.__unsubStore = undefined;
      state.__boundStore = undefined;
    }
    return rawProps;
  }
  if (state.__boundStore !== store && typeof store.subscribeChanges === 'function') {
    state.__unsubStore?.();
    state.__boundStore = store;
    state.__unsubStore = store.subscribeChanges(() => setState((prev) => ({ ...prev, __storeTick: (prev.__storeTick || 0) + 1 })));
  }
  const { onAction: _a, onClose: _c, onCancel: _x, onConfirm: _ok, ...snapProps } = store.getSnapshot();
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

interface ControllerCache {
  handlers: Record<string, (...args: any[]) => void>;
  latest: Record<string, (...args: any[]) => void>;
  /** Consumer callbacks passed through unchanged (not controller handlers). */
  passthrough: Set<string>;
  prevRaw: Record<string, any> | null;
  prevState: ControllerState | null;
  prevStateSnap: Record<string, any> | null;
  prevResolved: Record<string, any> | null;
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
    cache = { handlers: {}, latest: {}, passthrough: new Set(), prevRaw: null, prevState: null, prevStateSnap: null, prevResolved: null };
    Object.defineProperty(state, '__cache', { value: cache, configurable: true });
  }
  return cache;
}

/** Specs may precompute a per-render view model under the `snapshot` key (filled in `resolve`); the view can rely on it being present. */
export type ResolvedControllerProps<P> = P & { [K in keyof P & 'snapshot']-?: NonNullable<P[K]> };

export function bindControllerProps<P extends Record<string, any>>(
  props: P,
  state: ControllerState,
  setState: ControllerSetState,
  spec: ControllerSpec
): ResolvedControllerProps<P> {
  const raw = applyStoreSnapshot(props, state, setState);
  const cache = getControllerCache(state);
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

export function disposeController(state: ControllerState, spec: ControllerSpec): void {
  state.__unsubStore?.();
  state.__unsubStore = undefined;
  state.__boundStore = undefined;
  spec.dispose?.(state);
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
/** Escape hides a hover/focus tooltip until the pointer leaves or focus moves (WAI-ARIA tooltip pattern). */
export const tooltipDismissField: ControllerSpec = {
  keys: ['dismissed'],
  handlers: ({ raw, update }) => ({
    onDismissChange: (dismissed: boolean) => { update({ dismissed }); raw.onDismissChange?.(dismissed); },
  }),
};

export const dialogDismissField: ControllerSpec = {
  keys: ['open'],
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
        const next = !Boolean(resolved.expanded);
        update({ expanded: next });
        raw.onExpandedChange?.(next);
      }
      raw.onClick?.();
    },
  }),
};

export const menuItemController = expandedField;
export const menuSubItemController = expandedField;

import { focusElementSafely, getNextRovingIndex, resolveId } from './core-a11y.js';
import { setFloatingTriggerState } from './core-floating-dom.js';
import { buildFloatingRegions, consumeToastSwipeDirection, parseFloatingPlacement, subscribeToastDragState, type FloatingPlacement, type FloatingRegion, type SwipeDirection } from './core-floating.js';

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

export function formatToasterCount(label: string | ((count: number) => string) | undefined, count: number): string {
  if (typeof label === 'function') return label(count);
  if (typeof label === 'string' && label.trim() !== '') return label;
  return `${count} notifications`;
}

function createSubscribableChannel<T extends object>(initial: T, onAnyChange?: () => void) {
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
      for (const tid of [...timers.keys()]) resumeSingle(tid);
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

  const unsubDrag = subscribeToastDragState((dragging) => {
    isAnyDragging = dragging;
    if (dragging) {
      for (const r of regions) if (r.expanded) dragLockedByPlacement[r.placement] = true;
      syncPauseState();
    } else {
      for (const key of Object.keys(dragLockedByPlacement)) delete dragLockedByPlacement[key];
      syncPauseState();
      recompute();
    }
  });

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
    dismiss: (id: string, direction?: SwipeDirection | null) => {
      if (dismissingMap[id]) return;
      startExit(id, direction ?? consumeToastSwipeDirection(id));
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
      unsubDrag();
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
export type OverlayControllerHandle = ReturnType<typeof createOverlayController>;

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

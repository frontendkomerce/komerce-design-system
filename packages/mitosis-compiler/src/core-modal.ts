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
export type DialogEmitterOrFn<T = void> = ((value: T) => void) | { emit?: (value: T) => void };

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
  if (typeof queueMicrotask === 'function') {
    queueMicrotask(() => {
      if ((surface as { isConnected?: boolean }).isConnected !== false) {
        applyDialogAriaNow(surface, prefix);
      }
    });
  }
}

function emitDialogCallback<T>(cb: DialogEmitterOrFn<T> | undefined, value: T): boolean {
  if (typeof cb === 'function') {
    cb(value);
    return true;
  }
  if (cb && typeof cb.emit === 'function') {
    cb.emit(value);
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

import { focusElementSafely, getNextRovingIndex } from './core-a11y.js';
import {
  armBagTimer, createDragTimerBag, endBagDrag, getBagDeltaX, getBagDeltaY,
  moveBagDrag, pauseBagTimer, resumeBagTimer, startBagDrag, stopBagDrag, stopBagTimer,
  type DragTimerBag, type FloatingPlacement, type FloatingRegion, type SwipeDirection,
} from './core-floating.js';
import { type createOverlayController, type OverlayToastEntry } from './core-overlay.js';
import { createToastHostController, getDefaultOverlayController } from './core-toaster.js';
import { composeControllers, dismissField, openField, type ControllerContext, type ControllerSpec, type ControllerState } from './core-controller.js';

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

import { armBagTimer, createDragTimerBag, endBagDrag, getBagDeltaX, getBagDeltaY, moveBagDrag, pauseBagTimer, resumeBagTimer, startBagDrag, stopBagTimer, type DragTimerBag } from './core-floating.js';
import { composeControllers, dismissField, openField, type ControllerContext, type ControllerSpec, type ControllerState } from './core-controller.js';

/** Auto-dismiss timer (paused on hover) and swipe-to-dismiss for Toast; state lives in the controller, not the view. */
type PointerLike = { button?: number; clientX?: number; clientY?: number; pointerId?: number; target?: unknown; currentTarget?: unknown };

function bagOf(state: ControllerState): DragTimerBag {
  return state.__toastBag || (state.__toastBag = createDragTimerBag());
}

function closeToast(state: ControllerState): void {
  const ctx = state.__toastCtx as ControllerContext | undefined;
  if (!ctx) return;
  ctx.update({ open: false, isDragging: false, dragX: 0, dragY: 0 });
  ctx.raw.onClose?.();
  ctx.raw.onOpenChange?.(false);
}

function finishDrag(ctx: ControllerContext, e: PointerLike, cancelled: boolean): void {
  if (!bagOf(ctx.state).isDragging) return;
  ctx.update({ isDragging: false, dragX: 0, dragY: 0 });
  if (endBagDrag(bagOf(ctx.state), e, ctx.resolved.placement, ctx.resolved.swipeThreshold, cancelled)) closeToast(ctx.state);
  else if (cancelled || ctx.resolved.pauseOnHover !== false) resumeBagTimer(bagOf(ctx.state), ctx.resolved.open, () => closeToast(ctx.state));
}

export const toastDragField: ControllerSpec = {
  keys: ['isDragging', 'dragX', 'dragY'],
  resolve: (ctx) => {
    ctx.state.__toastCtx = ctx;
    const duration = ctx.resolved.duration || 0;
    if (ctx.resolved.open === false) {
      // A closed toast drops its pending timer and re-arms when it opens again.
      if (ctx.state.__toastArmed) stopBagTimer(bagOf(ctx.state));
      ctx.state.__toastArmed = false;
      return;
    }
    if (ctx.state.__toastArmed || duration <= 0) return;
    ctx.state.__toastArmed = true;
    armBagTimer(bagOf(ctx.state), duration, ctx.resolved.open ?? true, () => closeToast(ctx.state));
  },
  dispose: (state) => {
    if (state.__toastBag) stopBagTimer(state.__toastBag);
    state.__toastCtx = undefined;
  },
  handlers: (ctx) => ({
    onToastEnter: () => { if (ctx.resolved.pauseOnHover !== false) pauseBagTimer(bagOf(ctx.state)); },
    onToastLeave: () => { if (ctx.resolved.pauseOnHover !== false) resumeBagTimer(bagOf(ctx.state), ctx.resolved.open, () => closeToast(ctx.state)); },
    onDragStart: (e: PointerLike) => { if (startBagDrag(bagOf(ctx.state), e, ctx.resolved.draggable)) ctx.update({ isDragging: true, dragX: 0, dragY: 0 }); },
    onDragMove: (e: PointerLike) => {
      const bag = bagOf(ctx.state);
      if (moveBagDrag(bag, e)) ctx.update({ dragX: getBagDeltaX(bag), dragY: getBagDeltaY(bag) });
    },
    onDragEnd: (e: PointerLike) => finishDrag(ctx, e, false),
    onDragCancel: (e: PointerLike) => finishDrag(ctx, e, true),
  }),
};

export const toastController = /* @__PURE__ */ composeControllers(openField, dismissField, toastDragField);

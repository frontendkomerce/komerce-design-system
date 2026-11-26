import { groupByKey } from './core-collection.js';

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

const lastSwipeDirections = new Map<string, SwipeDirection>();
let activeToastDragCount = 0;
const toastDragListeners = new Set<(dragging: boolean) => void>();

export function notifyToastDragState(active: boolean): void {
  const prev = activeToastDragCount > 0;
  activeToastDragCount = Math.max(0, activeToastDragCount + (active ? 1 : -1));
  const next = activeToastDragCount > 0;
  if (prev !== next) toastDragListeners.forEach((fn) => fn(next));
}

export function subscribeToastDragState(listener: (dragging: boolean) => void): () => void {
  toastDragListeners.add(listener);
  return () => { toastDragListeners.delete(listener); };
}

export function isToastDragActive(): boolean {
  return activeToastDragCount > 0;
}

export function recordToastSwipeDirection(id?: string, direction?: SwipeDirection | null): void {
  if (!id || !direction) return;
  if (lastSwipeDirections.size >= 32) {
    const first = lastSwipeDirections.keys().next().value;
    if (first) lastSwipeDirections.delete(first);
  }
  lastSwipeDirections.set(id, direction);
}

export function consumeToastSwipeDirection(id?: string): SwipeDirection | null {
  if (!id) return null;
  const dir = lastSwipeDirections.get(id) ?? null;
  lastSwipeDirections.delete(id);
  return dir;
}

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
      ...(baseStyle || {}),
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
    ...(baseStyle || {}),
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

export function stopBagDrag(bag: DragTimerBag): void {
  const wasDragging = bag.isDragging;
  detachWindowDragListeners(bag);
  bag.isDragging = false;
  bag.deltaX = 0;
  bag.deltaY = 0;
  bag.pointerId = null;
  bag.hasMoved = false;
  if (wasDragging) notifyToastDragState(false);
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
  notifyToastDragState(true);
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
  notifyToastDragState(false);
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

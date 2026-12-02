import { buildFloatingRegions, type FloatingPlacement, type FloatingRegion, type SwipeDirection } from './core-floating.js';
import { createOverlayController, type OverlayToastEntry } from './core-overlay.js';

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

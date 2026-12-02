import { resolveId } from './core-a11y.js';
import { setFloatingTriggerState } from './core-floating-dom.js';
import { createSubscribableChannel } from './core-overlay.js';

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

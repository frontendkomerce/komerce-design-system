/// <reference lib="dom" />
import { autoUpdate, computePosition, flip, hide, offset, shift, size, type Placement } from '@floating-ui/dom';

export interface FloatingAnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FloatingVirtualAnchor {
  getBoundingClientRect(): FloatingAnchorRect;
  contextElement?: Element;
}

/**
 * Collision-aware positioning for overlays marked in markup: the floating element carries
 * `data-floating="<placement>"` (and optional `data-floating-offset`, `data-floating-flip="any"`),
 * its anchor carries `data-floating-anchor` (defaults to the root or explicit `options.anchor`);
 * `data-floating-width="anchor"` matches the anchor width and `data-floating-fit="height"` caps
 * the height to the space left in the viewport. Uses `position: fixed`, so ancestors with
 * `overflow: hidden` no longer clip the overlay; CSS position classes stay as the SSR fallback.
 */
/** Duck-typed so nodes from another realm (iframes) qualify; `instanceof Element` would reject them. */
function isElementLike(value: unknown): value is Element {
  const el = value as { querySelector?: unknown; getBoundingClientRect?: unknown } | null | undefined;
  return typeof el?.querySelector === 'function' && typeof el?.getBoundingClientRect === 'function';
}

function isAnchorLike(value: unknown): value is Element | FloatingVirtualAnchor {
  const el = value as { getBoundingClientRect?: unknown } | null | undefined;
  return typeof el?.getBoundingClientRect === 'function';
}

export interface FloatingAttachOptions {
  track?: boolean;
  floatingSelector?: string;
  anchor?: unknown;
  preservePositionOnStop?: boolean;
}

export interface FloatingTriggerPatch {
  hovered?: boolean;
  focused?: boolean;
  open?: boolean;
  anchor?: unknown;
  forceUpdate?: boolean;
}

const POSITION_KEYS = ['position', 'left', 'top', 'right', 'bottom', 'margin', 'translate', 'transform', 'maxHeight', 'width'] as const;
const VIEWPORT_PADDING = 8;

const floatingGen = new WeakMap<HTMLElement, number>();

function bumpGen(floating: HTMLElement): number {
  const next = (floatingGen.get(floating) || 0) + 1;
  floatingGen.set(floating, next);
  return next;
}

function readPlacement(el: Element): Placement {
  const value = el.getAttribute('data-floating') || 'bottom-start';
  return /^(top|bottom|left|right)(-(start|end))?$/.test(value) ? (value as Placement) : 'bottom-start';
}

function readOffset(el: Element): number {
  const raw = el.getAttribute('data-floating-offset');
  const parsed = raw === null || raw === '' ? Number.NaN : Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 8;
}

function resetPosition(floating: HTMLElement): void {
  bumpGen(floating);
  for (const key of POSITION_KEYS) floating.style[key] = '';
  floating.removeAttribute('data-side');
  floating.removeAttribute('data-align');
  floating.removeAttribute('data-reference-hidden');
}

export function positionFloating(anchor: Element | FloatingVirtualAnchor, floating: HTMLElement): Promise<void> {
  const gen = bumpGen(floating);
  if (floating.style.position !== 'fixed') floating.style.position = 'fixed';
  const flipOptions = floating.getAttribute('data-floating-flip') === 'any'
    ? { padding: VIEWPORT_PADDING, fallbackAxisSideDirection: 'start' as const, fallbackStrategy: 'bestFit' as const }
    : { padding: VIEWPORT_PADDING };
  return computePosition(anchor, floating, {
    strategy: 'fixed',
    placement: readPlacement(floating),
    middleware: [
      offset(readOffset(floating)),
      flip(flipOptions),
      shift({ padding: VIEWPORT_PADDING }),
      size({
        padding: VIEWPORT_PADDING,
        apply: ({ availableHeight, rects }) => {
          if (floating.getAttribute('data-floating-fit') === 'height') floating.style.maxHeight = `${Math.max(0, Math.floor(availableHeight))}px`;
          if (floating.getAttribute('data-floating-width') === 'anchor') floating.style.width = `${rects.reference.width}px`;
        },
      }),
      hide({ padding: VIEWPORT_PADDING }),
    ],
  }).then(({ x, y, placement, middlewareData }) => {
    if (floatingGen.get(floating) !== gen) return;
    Object.assign(floating.style, { position: 'fixed', left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto', margin: '0', translate: 'none', transform: 'none' });
    const [side, align] = placement.split('-');
    floating.setAttribute('data-side', side!);
    floating.setAttribute('data-align', align || 'center');
    if (middlewareData.hide?.referenceHidden) floating.setAttribute('data-reference-hidden', 'true');
    else floating.removeAttribute('data-reference-hidden');
  });
}

function resolveFloatingPair(root: Element, options: FloatingAttachOptions): { anchor: Element | FloatingVirtualAnchor; floating: HTMLElement } | null {
  const floating = (options.floatingSelector ? root.querySelector(options.floatingSelector) : root.querySelector('[data-floating]')) as HTMLElement | null;
  if (!floating) return null;
  const anchor: Element | FloatingVirtualAnchor = isAnchorLike(options.anchor)
    ? options.anchor
    : (typeof root.hasAttribute === 'function' && root.hasAttribute('data-floating-anchor')
      ? root
      : (root.querySelector('[data-floating-anchor]') ?? root));
  return { anchor, floating };
}

/** Positions the root's floating part and keeps it in place on scroll/resize; returns the cleanup. */
export function attachFloating(root: unknown, options: FloatingAttachOptions = {}): () => void {
  if (!isElementLike(root) || typeof window === 'undefined') return () => {};
  const pair = resolveFloatingPair(root, options);
  if (!pair) return () => {};
  const { anchor, floating } = pair;
  const update = () => { void positionFloating(anchor, floating); };
  const stop = options.track === false ? (update(), () => {}) : autoUpdate(anchor, floating, update);
  return () => {
    stop();
    if (options.preservePositionOnStop) bumpGen(floating);
    else resetPosition(floating);
  };
}

interface FloatingTriggerEntry {
  hovered: boolean;
  focused: boolean;
  open: boolean;
  anchor: unknown;
  floatingSelector?: string;
  stop: (() => void) | null;
}

const triggerRegistry = new WeakMap<Element, FloatingTriggerEntry>();

/** Manages persistent autoUpdate tracking across overlapping hover, focus, and open triggers. */
export function setFloatingTriggerState(root: unknown, patch: FloatingTriggerPatch, options: FloatingAttachOptions = {}): void {
  if (!isElementLike(root) || typeof window === 'undefined') return;
  let entry = triggerRegistry.get(root);
  if (!entry) {
    entry = { hovered: false, focused: false, open: false, anchor: undefined, floatingSelector: options.floatingSelector, stop: null };
    triggerRegistry.set(root, entry);
  }
  const prevAnchor = entry.anchor;
  if (patch.hovered !== undefined) entry.hovered = patch.hovered;
  if (patch.focused !== undefined) entry.focused = patch.focused;
  if (patch.open !== undefined) entry.open = patch.open;
  if ('anchor' in patch) entry.anchor = patch.anchor;
  if (options.floatingSelector) entry.floatingSelector = options.floatingSelector;

  const active = entry.hovered || entry.focused || entry.open;
  if (!active) {
    if (entry.stop) {
      entry.stop();
      entry.stop = null;
    }
    return;
  }
  if (!entry.stop || prevAnchor !== entry.anchor) {
    entry.stop?.();
    entry.stop = attachFloating(root, { floatingSelector: entry.floatingSelector, anchor: entry.anchor, preservePositionOnStop: true });
  } else if (patch.forceUpdate) {
    const pair = resolveFloatingPair(root, { floatingSelector: entry.floatingSelector, anchor: entry.anchor });
    if (pair) void positionFloating(pair.anchor, pair.floating);
  }
}

/** Stops any active autoUpdate tracking for a root element (call on unmount). */
export function detachFloating(root: unknown): void {
  if (!isElementLike(root)) return;
  const entry = triggerRegistry.get(root);
  if (!entry) return;
  entry.stop?.();
  entry.stop = null;
  const pair = resolveFloatingPair(root, { floatingSelector: entry.floatingSelector, anchor: entry.anchor });
  if (pair) resetPosition(pair.floating);
  triggerRegistry.delete(root);
}

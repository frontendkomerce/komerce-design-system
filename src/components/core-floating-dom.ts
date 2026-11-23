/// <reference lib="dom" />
import { autoUpdate, computePosition, flip, offset, shift, size, type Placement } from '@floating-ui/dom';

/**
 * Collision-aware positioning for overlays marked in markup: the floating element carries
 * `data-floating="<placement>"` (and optional `data-floating-offset`), its anchor carries
 * `data-floating-anchor` (defaults to the root); `data-floating-width="anchor"` matches the anchor width and `data-floating-fit="height"` caps the height to the space left in the viewport. Uses `position: fixed`, so ancestors with
 * `overflow: hidden` no longer clip the overlay; CSS position classes stay as the SSR fallback.
 */
/** Duck-typed so nodes from another realm (iframes) qualify; `instanceof Element` would reject them. */
function isElementLike(value: unknown): value is Element {
  const el = value as { querySelector?: unknown; getBoundingClientRect?: unknown } | null | undefined;
  return typeof el?.querySelector === 'function' && typeof el?.getBoundingClientRect === 'function';
}

const POSITION_KEYS = ['position', 'left', 'top', 'right', 'bottom', 'margin', 'translate', 'transform', 'maxHeight', 'width'] as const;
const VIEWPORT_PADDING = 8;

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
  for (const key of POSITION_KEYS) floating.style[key] = '';
  floating.removeAttribute('data-side');
}

export function positionFloating(anchor: Element, floating: HTMLElement): Promise<void> {
  return computePosition(anchor, floating, {
    strategy: 'fixed',
    placement: readPlacement(floating),
    middleware: [
      offset(readOffset(floating)),
      flip({ padding: VIEWPORT_PADDING }),
      shift({ padding: VIEWPORT_PADDING }),
      size({
        padding: VIEWPORT_PADDING,
        apply: ({ availableHeight, rects }) => {
          if (floating.getAttribute('data-floating-fit') === 'height') floating.style.maxHeight = `${Math.max(0, Math.floor(availableHeight))}px`;
          if (floating.getAttribute('data-floating-width') === 'anchor') floating.style.width = `${rects.reference.width}px`;
        },
      }),
    ],
  }).then(({ x, y, placement }) => {
    Object.assign(floating.style, { position: 'fixed', left: `${x}px`, top: `${y}px`, right: 'auto', bottom: 'auto', margin: '0', translate: 'none', transform: 'none' });
    floating.setAttribute('data-side', placement.split('-')[0]!);
  });
}

/** Positions the root's floating part and keeps it in place on scroll/resize; returns the cleanup. */
export function attachFloating(root: unknown, options: { track?: boolean } = {}): () => void {
  if (!isElementLike(root) || typeof window === 'undefined') return () => {};
  const floating = root.querySelector('[data-floating]') as HTMLElement | null;
  if (!floating) return () => {};
  const anchor = root.querySelector('[data-floating-anchor]') ?? root;
  const update = () => { void positionFloating(anchor, floating); };
  const stop = options.track === false ? (update(), () => {}) : autoUpdate(anchor, floating, update);
  return () => {
    stop();
    resetPosition(floating);
  };
}

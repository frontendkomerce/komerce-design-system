export interface VirtualWindowItem {
  index: number;
  start: number;
  size: number;
  end: number;
}

export interface VirtualWindowOptions {
  totalItems: number;
  itemHeight?: number;
  itemHeights?: ReadonlyArray<number> | ((index: number) => number);
  offsets?: ReadonlyArray<number>;
  containerHeight: number;
  scrollTop: number;
  overscan?: number;
}

export interface VirtualWindowResult {
  startIndex: number;
  endIndex: number;
  virtualItems: VirtualWindowItem[];
  paddingTop: number;
  paddingBottom: number;
  totalHeight: number;
  clampedScrollTop: number;
}

function binarySearchStartOffset(offsets: ReadonlyArray<number>, targetOffset: number): number {
  let low = 0;
  let high = Math.max(0, offsets.length - 2);
  while (low <= high) {
    const mid = (low + high) >>> 1;
    const endOffset = offsets[mid + 1] ?? 0;
    if (endOffset <= targetOffset) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return Math.min(Math.max(0, low), Math.max(0, offsets.length - 2));
}

export function buildVirtualOffsets(
  totalItems: number,
  itemHeight = 48,
  itemHeights?: ReadonlyArray<number> | ((index: number) => number)
): number[] {
  const offsets = new Array<number>(totalItems + 1);
  offsets[0] = 0;
  const isFn = typeof itemHeights === 'function';
  const fallbackH = itemHeight > 0 ? itemHeight : 48;
  for (let i = 0; i < totalItems; i++) {
    const rawH = isFn ? (itemHeights as (idx: number) => number)(i) : (itemHeights as ReadonlyArray<number> | undefined)?.[i];
    const h = rawH !== undefined && Number.isFinite(rawH) && rawH > 0 ? rawH : fallbackH;
    offsets[i + 1] = offsets[i]! + h;
  }
  return offsets;
}

export function getVirtualWindow(options: VirtualWindowOptions): VirtualWindowResult {
  const { totalItems, itemHeight = 48, itemHeights, offsets: precomputedOffsets, containerHeight, scrollTop, overscan = 3 } = options;
  const safeContainer = Math.max(0, Number.isFinite(containerHeight) ? containerHeight : 0);
  const safeOverscan = Math.max(0, Number.isFinite(overscan) ? Math.floor(overscan) : 3);

  if (totalItems <= 0 || (!itemHeights && !precomputedOffsets && itemHeight <= 0)) {
    return {
      startIndex: 0,
      endIndex: 0,
      virtualItems: [],
      paddingTop: 0,
      paddingBottom: 0,
      totalHeight: 0,
      clampedScrollTop: 0,
    };
  }

  if (precomputedOffsets || itemHeights) {
    const offsets =
      precomputedOffsets && precomputedOffsets.length === totalItems + 1
        ? precomputedOffsets
        : buildVirtualOffsets(totalItems, itemHeight, itemHeights);
    const totalHeight = offsets[totalItems]!;
    const maxScroll = Math.max(0, totalHeight - safeContainer);
    const clampedScrollTop = Math.min(Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0), maxScroll);
    const rawStart = binarySearchStartOffset(offsets, clampedScrollTop);
    const viewportBottom = clampedScrollTop + safeContainer;
    let rawEnd = rawStart;
    while (rawEnd < totalItems && offsets[rawEnd]! < viewportBottom) {
      rawEnd++;
    }
    if (rawEnd <= rawStart) rawEnd = Math.min(totalItems, rawStart + 1);

    const startIndex = Math.max(0, rawStart - safeOverscan);
    const endIndex = Math.min(totalItems, rawEnd + safeOverscan);
    const virtualItems: VirtualWindowItem[] = new Array<VirtualWindowItem>(Math.max(0, endIndex - startIndex));
    for (let index = startIndex; index < endIndex; index++) {
      const start = offsets[index]!;
      const end = offsets[index + 1]!;
      virtualItems[index - startIndex] = { index, start, size: end - start, end };
    }
    const paddingTop = offsets[startIndex]!;
    const paddingBottom = Math.max(0, totalHeight - offsets[endIndex]!);
    return {
      startIndex,
      endIndex,
      virtualItems,
      paddingTop,
      paddingBottom,
      totalHeight,
      clampedScrollTop,
    };
  }

  const totalHeight = totalItems * itemHeight;
  const maxScroll = Math.max(0, totalHeight - safeContainer);
  const clampedScrollTop = Math.min(Math.max(0, Number.isFinite(scrollTop) ? scrollTop : 0), maxScroll);
  const rawStart = Math.min(totalItems - 1, Math.floor(clampedScrollTop / itemHeight));
  const visibleCount = safeContainer > 0 ? Math.ceil(safeContainer / itemHeight) : 1;
  const startIndex = Math.max(0, rawStart - safeOverscan);
  const endIndex = Math.min(totalItems, rawStart + visibleCount + safeOverscan);
  const itemCount = Math.max(0, endIndex - startIndex);
  const virtualItems: VirtualWindowItem[] = new Array<VirtualWindowItem>(itemCount);
  for (let i = 0; i < itemCount; i++) {
    const index = startIndex + i;
    const start = index * itemHeight;
    virtualItems[i] = { index, start, size: itemHeight, end: start + itemHeight };
  }
  return {
    startIndex,
    endIndex,
    virtualItems,
    paddingTop: startIndex * itemHeight,
    paddingBottom: Math.max(0, (totalItems - endIndex) * itemHeight),
    totalHeight,
    clampedScrollTop,
  };
}

export interface ScrollBottomMetrics {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export function isNearScrollBottom(metrics: ScrollBottomMetrics | null | undefined, threshold = 64): boolean {
  if (!metrics) return false;
  const { scrollTop, scrollHeight, clientHeight } = metrics;
  if (!Number.isFinite(scrollTop) || !Number.isFinite(scrollHeight) || !Number.isFinite(clientHeight)) return false;
  if (scrollHeight <= 0 || clientHeight <= 0) return false;
  const safeThreshold = Math.max(0, Number.isFinite(threshold) ? threshold : 64);
  return scrollHeight - (scrollTop + clientHeight) <= safeThreshold;
}

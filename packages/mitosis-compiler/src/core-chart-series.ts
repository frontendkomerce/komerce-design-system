export function muteSeriesValues<T extends { values?: number[]; value?: number }>(
  data: ReadonlyArray<T>,
  mutedIndices: ReadonlyArray<number>
): T[] {
  const list = data || [];
  const muted = mutedIndices || [];
  if (muted.length === 0) {
    return list.map((d) => ({ ...d, ...(Array.isArray(d.values) ? { values: [...d.values] } : {}) }));
  }
  const mutedSet = new Set(muted);
  return list.map((item, itemIdx) => {
    if (Array.isArray(item.values)) {
      return { ...item, values: item.values.map((v, sIdx) => (mutedSet.has(sIdx) ? 0 : v)) };
    }
    if (typeof item.value === 'number') {
      return { ...item, value: mutedSet.has(itemIdx) ? 0 : item.value };
    }
    return { ...item };
  });
}

export function filterActiveSeries<T extends { series?: number }>(
  items: ReadonlyArray<T>,
  mutedIndices: ReadonlyArray<number>
): T[] {
  const list = items || [];
  const muted = mutedIndices || [];
  if (muted.length === 0) return [...list];
  const mutedSet = new Set(muted);
  return list.filter((item, idx) => !mutedSet.has(typeof item.series === 'number' ? item.series : idx));
}

export function computeNiceTicks(maxValue: number, count = 5): { max: number; ticks: number[] } {
  const safeCount = Math.max(2, Math.floor(count || 5));
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    const step = 100 / (safeCount - 1);
    return {
      max: 100,
      ticks: Array.from({ length: safeCount }, (_, i) => Number((100 - i * step).toFixed(4))),
    };
  }
  const rawStep = maxValue / (safeCount - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / mag;
  const niceMult = residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  const step = niceMult * mag;
  const niceMax = Number((step * (safeCount - 1)).toPrecision(12));
  const ticks = Array.from({ length: safeCount }, (_, i) =>
    i === safeCount - 1 ? 0 : Number((niceMax - i * step).toPrecision(12))
  );
  return { max: niceMax, ticks };
}

export interface ChartYScalePoint {
  value?: number;
  values?: number[];
}

export function resolveChartYScale(
  data?: ReadonlyArray<ChartYScalePoint>,
  yTicks?: ReadonlyArray<number>,
  maxValue?: number,
  mutedSeries?: ReadonlyArray<number>,
  zoomRange?: readonly [number, number],
  tickCount = 5
): { yTicks: number[]; maxScale: number } {
  const explicitMax = typeof maxValue === 'number' && Number.isFinite(maxValue) && maxValue > 0 ? maxValue : 0;
  if (Array.isArray(yTicks)) {
    const firstTick = yTicks.length > 0 && typeof yTicks[0] === 'number' && Number.isFinite(yTicks[0]) && yTicks[0] > 0 ? yTicks[0] : 0;
    return {
      yTicks: [...yTicks],
      maxScale: explicitMax || firstTick,
    };
  }
  const rows = data || [];
  const count = rows.length;
  const mutedSet = new Set(mutedSeries || []);
  const [winStart, winEnd] = count > 1 && zoomRange && zoomRange.length >= 2
    ? clampZoomRange(zoomRange, count, 1)
    : [0, count];
  let max = 0;
  for (let i = winStart; i < winEnd; i++) {
    const r = rows[i];
    if (!r) continue;
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    for (let sIdx = 0; sIdx < vals.length; sIdx++) {
      if (mutedSet.has(sIdx)) continue;
      const v = vals[sIdx] ?? 0;
      if (Number.isFinite(v) && v > max) max = v;
    }
  }
  const nice = computeNiceTicks(max, tickCount);
  return {
    yTicks: nice.ticks,
    maxScale: explicitMax || nice.max,
  };
}

export type ChartZoomRange = [number, number];

export function clampZoomRange(
  range: readonly [number, number] | undefined,
  totalCount: number,
  minSpan = 2
): ChartZoomRange {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (total === 0) return [0, 0];
  const safeMin = Math.min(total, Math.max(1, Math.floor(minSpan || 1)));
  if (!range || range.length < 2) return [0, total];
  const rawStart = Number.isFinite(range[0]) ? Math.floor(range[0]) : 0;
  const rawEnd = Number.isFinite(range[1]) ? Math.floor(range[1]) : total;
  let start = Math.max(0, Math.min(rawStart, rawEnd));
  let end = Math.min(total, Math.max(rawStart, rawEnd));
  if (end - start < safeMin) {
    const center = Math.round((start + end) / 2);
    start = Math.max(0, Math.min(total - safeMin, center - Math.floor(safeMin / 2)));
    end = Math.min(total, start + safeMin);
  }
  return [start, end];
}

export function zoomRangeAt(
  range: readonly [number, number] | undefined,
  factor: number,
  anchorRatio = 0.5,
  totalCount = 0,
  minSpan = 2
): ChartZoomRange {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (total === 0) return [0, 0];
  const safeMin = Math.min(total, Math.max(1, Math.floor(minSpan || 1)));
  const [curStart, curEnd] = clampZoomRange(range, total, safeMin);
  const curSpan = curEnd - curStart;
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1;
  let nextSpan = Math.round(curSpan * safeFactor);
  if (safeFactor < 1 && nextSpan >= curSpan && curSpan > safeMin) nextSpan = curSpan - 1;
  if (safeFactor > 1 && nextSpan <= curSpan && curSpan < total) nextSpan = curSpan + 1;
  nextSpan = Math.max(safeMin, Math.min(total, nextSpan));
  const ratio = Number.isFinite(anchorRatio) ? Math.max(0, Math.min(1, anchorRatio)) : 0.5;
  const anchor = curStart + curSpan * ratio;
  let nextStart = Math.round(anchor - nextSpan * ratio);
  nextStart = Math.max(0, Math.min(total - nextSpan, nextStart));
  return [nextStart, nextStart + nextSpan];
}

export function panZoomRange(
  range: readonly [number, number] | undefined,
  deltaItems: number,
  totalCount: number,
  minSpan = 2
): ChartZoomRange {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (total === 0) return [0, 0];
  const [curStart, curEnd] = clampZoomRange(range, total, minSpan);
  const span = curEnd - curStart;
  const shift = Number.isFinite(deltaItems) ? Math.round(deltaItems) : 0;
  const nextStart = Math.max(0, Math.min(total - span, curStart + shift));
  return [nextStart, nextStart + span];
}

export function sliceChartWindow<T>(
  data?: ReadonlyArray<T>,
  range?: readonly [number, number]
): T[] {
  const list = data || [];
  if (!range || range.length < 2 || list.length === 0) return [...list];
  const [start, end] = clampZoomRange(range, list.length, 1);
  return list.slice(start, end);
}

export function getNearestPointIndex(ratio: number, count: number): number {
  const total = Math.floor(count || 0);
  if (total <= 0) return -1;
  if (total === 1) return 0;
  const safeRatio = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
  return Math.round(safeRatio * (total - 1));
}

export interface ChartTooltipAnchor {
  open: boolean;
  text: string;
  x: number;
  y: number;
  left: string;
  top: string;
}

export function getChartTooltipAnchor(
  text: string,
  target?: { getBoundingClientRect?: () => { left: number; top: number; width: number; height: number } } | null,
  container?: { getBoundingClientRect?: () => { left: number; top: number; width: number; height: number } } | null,
  offset = 8
): ChartTooltipAnchor {
  if (!target?.getBoundingClientRect || !container?.getBoundingClientRect) {
    return { open: false, text: '', x: 0, y: 0, left: '0px', top: '0px' };
  }
  const tRect = target.getBoundingClientRect();
  const cRect = container.getBoundingClientRect();
  const x = Math.round(tRect.left - cRect.left + tRect.width / 2);
  const y = Math.round(tRect.top - cRect.top - offset);
  return { open: true, text, x, y, left: `${x}px`, top: `${y}px` };
}

export function getSvgTooltipAnchor(
  text: string,
  cx: number,
  cy: number,
  viewWidth: number,
  viewHeight: number,
  offsetPx = 10
): ChartTooltipAnchor {
  const safeW = viewWidth > 0 ? viewWidth : 100;
  const safeH = viewHeight > 0 ? viewHeight : 100;
  const xPct = Number(((cx / safeW) * 100).toFixed(2));
  const yPct = Number(((cy / safeH) * 100).toFixed(2));
  return {
    open: true,
    text,
    x: cx,
    y: cy,
    left: `${xPct}%`,
    top: offsetPx ? `calc(${yPct}% - ${offsetPx}px)` : `${yPct}%`,
  };
}

export function shouldShowDataLabel(value: number, hideZero?: boolean): boolean {
  return !(hideZero && value === 0);
}

export function getSeriesName(
  seriesNames: ReadonlyArray<string> | undefined,
  index: number,
  fallbackPrefix = 'Series'
): string {
  return seriesNames?.[index] || `${fallbackPrefix} ${index + 1}`;
}

export function isChartZoomed(
  range: readonly [number, number] | undefined,
  totalCount: number
): boolean {
  const total = Math.max(0, Math.floor(totalCount || 0));
  if (!range || range.length < 2 || total <= 2) return false;
  const [start, end] = clampZoomRange(range, total, 1);
  return start > 0 || end < total;
}

interface ChartBrushElement {
  _brushActive?: boolean;
  _brushStartRatio?: number;
  _brushCurRatio?: number;
  setAttribute?: (name: string, value: string) => void;
  removeAttribute?: (name: string) => void;
  getBoundingClientRect?: () => { left: number; width: number };
  querySelector?: (selector: string) => { style?: Record<string, string> } | null;
}

function getBrushEventRatio(event: unknown, el: ChartBrushElement): number | null {
  const ev = event as { clientX?: number; touches?: ArrayLike<{ clientX?: number }> };
  const clientX = typeof ev?.clientX === 'number' ? ev.clientX : ev?.touches?.[0]?.clientX;
  const rect = el?.getBoundingClientRect?.();
  if (typeof clientX !== 'number' || !rect || rect.width <= 0) return null;
  return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
}

export function handleChartBrushStart(event: unknown, enabled?: boolean): void {
  if (!enabled) return;
  const ev = event as { button?: number; currentTarget?: ChartBrushElement };
  if (typeof ev?.button === 'number' && ev.button !== 0) return;
  const el = ev?.currentTarget;
  if (!el) return;
  const ratio = getBrushEventRatio(event, el);
  if (ratio === null) return;
  el._brushActive = true;
  el._brushStartRatio = ratio;
  el._brushCurRatio = ratio;
  const box = el.querySelector?.('[data-chart-brush]');
  if (box?.style) {
    box.style.left = `${(ratio * 100).toFixed(2)}%`;
    box.style.width = '0%';
    box.style.opacity = '0';
  }
}

export function handleChartBrushMove(event: unknown, enabled?: boolean): void {
  if (!enabled) return;
  const ev = event as { buttons?: number; currentTarget?: ChartBrushElement };
  const el = ev?.currentTarget;
  if (!el?._brushActive) return;
  if (typeof ev.buttons === 'number' && (ev.buttons & 1) === 0) {
    handleChartBrushCancel(event);
    return;
  }
  const ratio = getBrushEventRatio(event, el);
  if (ratio === null) return;
  el._brushCurRatio = ratio;
  const start = el._brushStartRatio ?? ratio;
  const leftPct = Math.min(start, ratio) * 100;
  const widthPct = Math.abs(ratio - start) * 100;
  if (widthPct >= 1.5) {
    el.setAttribute?.('data-brushing', 'true');
  }
  const box = el.querySelector?.('[data-chart-brush]');
  if (box?.style) {
    box.style.left = `${leftPct.toFixed(2)}%`;
    box.style.width = `${widthPct.toFixed(2)}%`;
    box.style.opacity = widthPct >= 1.5 ? '0.28' : '0';
  }
}

export function handleChartBrushCancel(event: unknown): void {
  const ev = event as { currentTarget?: ChartBrushElement };
  const el = ev?.currentTarget;
  if (!el) return;
  el._brushActive = false;
  el.removeAttribute?.('data-brushing');
  const box = el.querySelector?.('[data-chart-brush]');
  if (box?.style) {
    box.style.width = '0%';
    box.style.opacity = '0';
  }
}

export function handleChartBrushEnd(
  event: unknown,
  enabled?: boolean,
  totalCount = 0,
  currentRange?: readonly [number, number],
  onZoomRangeChange?: ((range: ChartZoomRange | undefined) => void) | { emit?: (range: ChartZoomRange | undefined) => void }
): ChartZoomRange | undefined {
  if (!enabled) return undefined;
  const ev = event as { currentTarget?: ChartBrushElement };
  const el = ev?.currentTarget;
  if (!el?._brushActive) return undefined;
  const endRatio = getBrushEventRatio(event, el) ?? el._brushCurRatio ?? 0;
  const startRatio = el._brushStartRatio ?? endRatio;
  handleChartBrushCancel(event);
  const minR = Math.min(startRatio, endRatio);
  const maxR = Math.max(startRatio, endRatio);
  if (maxR - minR < 0.03 || totalCount <= 2) return undefined;
  const [winStart, winEnd] = clampZoomRange(currentRange, totalCount, 2);
  const winCount = winEnd - winStart;
  if (winCount <= 2) return undefined;
  const idx0 = winStart + getNearestPointIndex(minR, winCount);
  const idx1 = winStart + getNearestPointIndex(maxR, winCount);
  const lo = Math.min(idx0, idx1);
  const hi = Math.max(idx0, idx1);
  const nextRange = clampZoomRange([lo, Math.max(lo + 2, hi + 1)], totalCount, 2);
  if (typeof onZoomRangeChange === 'function') {
    onZoomRangeChange(nextRange);
  } else if (onZoomRangeChange && typeof onZoomRangeChange.emit === 'function') {
    onZoomRangeChange.emit(nextRange);
  }
  return nextRange;
}

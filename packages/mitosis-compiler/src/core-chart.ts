export function scaleLinear(options: { domain: [number, number]; range: [number, number] }) {
  const [d0, d1] = options.domain;
  const [r0, r1] = options.range;
  const spanD = d1 - d0 === 0 ? 1 : d1 - d0;
  const spanR = r1 - r0;
  const fn = (value: number): number => r0 + ((value - d0) / spanD) * spanR;
  fn.ticks = (count = 5): number[] => {
    const step = (d1 - d0) / Math.max(1, count - 1);
    return Array.from({ length: count }, (_, i) => d0 + i * step);
  };
  return fn;
}

export function scaleBand(options: { domain: string[]; range: [number, number]; padding?: number }) {
  const { domain, range, padding = 0.1 } = options;
  const n = domain.length;
  const span = range[1] - range[0];
  const step = n > 0 ? span / (n - padding) : 0;
  const bandwidth = step * (1 - padding);
  const indexMap = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const key = domain[i]!;
    if (!indexMap.has(key)) indexMap.set(key, i);
  }
  const fn = (key: string): number => {
    const idx = indexMap.get(key);
    return idx !== undefined ? range[0] + idx * step : range[0];
  };
  fn.bandwidth = bandwidth;
  fn.step = step;
  return fn;
}

export function getSmoothBezierPath(points: Array<{ x: number; y: number }>): string {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`;
  if (points.length === 2) return `M ${points[0]!.x} ${points[0]!.y} L ${points[1]!.x} ${points[1]!.y}`;
  const n = points.length;
  const dx: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const deltaX = points[i + 1]!.x - points[i]!.x;
    dx.push(deltaX);
    d.push(deltaX === 0 ? 0 : (points[i + 1]!.y - points[i]!.y) / deltaX);
  }
  const m: number[] = Array.from({ length: n }, () => 0);
  m[0] = 0;
  m[n - 1] = 0;
  for (let i = 1; i < n - 1; i++) {
    const dPrev = d[i - 1]!;
    const dNext = d[i]!;
    m[i] = dPrev * dNext <= 0 ? 0 : (dPrev + dNext) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    const slope = d[i]!;
    if (slope === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i]! / slope;
      const b = m[i + 1]! / slope;
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        m[i] = t * a * slope;
        m[i + 1] = t * b * slope;
      }
    }
  }
  let path = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < n - 1; i++) {
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const segDx = dx[i]!;
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    const cp1x = p1.x + segDx * 0.4;
    const cp1y = Math.min(maxY, Math.max(minY, p1.y + m[i]! * segDx * 0.4));
    const cp2x = p2.x - segDx * 0.4;
    const cp2y = Math.min(maxY, Math.max(minY, p2.y - m[i + 1]! * segDx * 0.4));
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

export function getAreaPath(points: Array<{ x: number; y: number }>, baselineY = 100): string {
  if (!points || points.length === 0) return '';
  const curve = getSmoothBezierPath(points);
  const first = points[0]!;
  const last = points[points.length - 1]!;
  return `${curve} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

export function getPieSlices(values: number[], radius = 50, innerRadius = 0) {
  const total = values.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);
  if (total <= 0) return [];
  let currentAngle = 0;
  return values.map((val, index) => {
    const fraction = val > 0 ? val / total : 0;
    const startAngle = currentAngle;
    const endAngle = currentAngle + fraction * 2 * Math.PI;
    currentAngle = endAngle;
    const x1 = radius + radius * Math.sin(startAngle);
    const y1 = radius - radius * Math.cos(startAngle);
    const x2 = radius + radius * Math.sin(endAngle);
    const y2 = radius - radius * Math.cos(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    const ix1 = radius + innerRadius * Math.sin(endAngle);
    const iy1 = radius - innerRadius * Math.cos(endAngle);
    const ix2 = radius + innerRadius * Math.sin(startAngle);
    const iy2 = radius - innerRadius * Math.cos(startAngle);
    const path = innerRadius > 0
      ? `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${ix1.toFixed(2)} ${iy1.toFixed(2)} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2.toFixed(2)} ${iy2.toFixed(2)} Z`
      : `M ${radius} ${radius} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
    return { index, value: val, fraction, startAngle, endAngle, path, isDonut: innerRadius > 0 };
  });
}

export interface ChartTooltipContext {
  label: string;
  value: number;
  pointIndex?: number;
  seriesIndex?: number;
  seriesName?: string;
  total?: number;
  percentage?: number;
  x?: number;
  y?: number;
  kind?: string;
}

export interface SharedTooltipItem {
  key: string;
  name: string;
  colorClass: string;
  colorStyle?: string;
  displayValue: string;
}

export interface SharedChartTooltip {
  label: string;
  items: SharedTooltipItem[];
}

export interface ChartPt {
  label: string;
  value?: number;
  values?: number[];
  tooltip?: string | ((ctx: ChartTooltipContext) => string);
}

export interface ChartScatterPt {
  label?: string;
  x: number;
  y: number;
  series?: number;
  tooltip?: string | ((ctx: ChartTooltipContext) => string);
}

export interface ChartWaterfallPt {
  label: string;
  value: number;
  isTotal?: boolean;
  tooltip?: string | ((ctx: ChartTooltipContext) => string);
}

function resolveChartTooltip(
  itemTooltip: string | ((ctx: ChartTooltipContext) => string) | undefined,
  formatTooltip: ((ctx: ChartTooltipContext) => string) | undefined,
  ctx: ChartTooltipContext,
  fallback: string
): string {
  if (typeof itemTooltip === 'function') return itemTooltip(ctx);
  if (itemTooltip) return itemTooltip;
  if (typeof formatTooltip === 'function') return formatTooltip(ctx);
  return fallback;
}

const SERIES_BG = ['kd:bg-chart-series-1', 'kd:bg-chart-series-2', 'kd:bg-chart-series-3', 'kd:bg-chart-series-4', 'kd:bg-chart-series-5'];
const SERIES_STROKE = ['kd:stroke-chart-series-1', 'kd:stroke-chart-series-2', 'kd:stroke-chart-series-3', 'kd:stroke-chart-series-4', 'kd:stroke-chart-series-5'];
const SERIES_FILL = ['kd:fill-chart-series-1', 'kd:fill-chart-series-2', 'kd:fill-chart-series-3', 'kd:fill-chart-series-4', 'kd:fill-chart-series-5'];
const SERIES_TEXT = ['kd:text-chart-series-1', 'kd:text-chart-series-2', 'kd:text-chart-series-3', 'kd:text-chart-series-4', 'kd:text-chart-series-5'];

export function formatChartValue(value: number, formatValue?: (val: number) => string): string {
  return typeof formatValue === 'function' ? formatValue(value) : String(value);
}

export function resolveSeriesColor(
  overrideColor: string | undefined,
  sIdx: number,
  defaultStroke = 'kd:stroke-chart-series-1',
  defaultFill = 'kd:fill-chart-series-1'
) {
  if (overrideColor) {
    const trimmed = overrideColor.trim();
    const bracketMatch = trimmed.match(/^(?:kd:)?(?:bg|stroke|fill|text)-\[([^\]]+)\]$/);
    const rawColor = bracketMatch ? bracketMatch[1]!.trim() : trimmed;
    if (rawColor.startsWith('#') || rawColor.startsWith('rgb') || rawColor.startsWith('hsl') || rawColor.startsWith('var(')) {
      return {
        strokeClass: '',
        fillClass: '',
        bgClass: '',
        textClass: '',
        strokeStyle: rawColor,
        fillStyle: rawColor,
        bgStyle: rawColor,
      };
    }
    const token = trimmed.replace(/^(?:kd:)?(bg|stroke|fill|text)-/, '');
    return {
      strokeClass: `kd:stroke-${token}`,
      fillClass: `kd:fill-${token}`,
      bgClass: `kd:bg-${token}`,
      textClass: `kd:text-${token}`,
      strokeStyle: undefined,
      fillStyle: undefined,
      bgStyle: undefined,
    };
  }
  const normStroke = defaultStroke && !defaultStroke.startsWith('kd:') ? `kd:${defaultStroke}` : defaultStroke;
  const normFill = defaultFill && !defaultFill.startsWith('kd:') ? `kd:${defaultFill}` : defaultFill;
  const strokeClass = sIdx === 0 && normStroke ? normStroke : SERIES_STROKE[sIdx % SERIES_STROKE.length]!;
  const fillClass = sIdx === 0 && normFill ? normFill : SERIES_FILL[sIdx % SERIES_FILL.length]!;
  const bgClass = sIdx === 0 && normFill ? normFill.replace(/^(?:kd:)?fill-/, 'kd:bg-') : SERIES_BG[sIdx % SERIES_BG.length]!;
  const textClass = sIdx === 0 && normFill ? normFill.replace(/^(?:kd:)?fill-/, 'kd:text-') : SERIES_TEXT[sIdx % SERIES_TEXT.length]!;
  return {
    strokeClass,
    fillClass,
    bgClass,
    textClass,
    strokeStyle: undefined,
    fillStyle: undefined,
    bgStyle: undefined,
  };
}

export function buildSharedTooltipData(
  label: string,
  values: number[],
  seriesNames?: string[],
  seriesColors?: string[],
  formatValue?: (val: number) => string,
  defaultColorClass = 'kd:bg-chart-series-1',
  mutedSeries?: ReadonlyArray<number> | ReadonlySet<number>,
  precomputedColors?: ReadonlyArray<ReturnType<typeof resolveSeriesColor>>
): SharedChartTooltip {
  const defaultFill = defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:fill-');
  const defaultStroke = defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:stroke-');
  const mutedSet = mutedSeries instanceof Set ? mutedSeries : new Set(mutedSeries || []);
  return {
    label,
    items: values
      .map((v, sIdx) => {
        const colors = precomputedColors?.[sIdx] ?? resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill);
        return {
          key: `${label}-tip-${sIdx}`,
          name: seriesNames?.[sIdx] || `Series ${sIdx + 1}`,
          colorClass: colors.bgClass,
          colorStyle: colors.bgStyle,
          displayValue: formatChartValue(v, formatValue),
          seriesIndex: sIdx,
        };
      })
      .filter((it) => !mutedSet.has(it.seriesIndex)),
  };
}

export function formatSharedTooltipText(shared: SharedChartTooltip): string {
  return `${shared.label}: ${shared.items.map((it) => `${it.name} ${it.displayValue}`).join(' • ')}`;
}

export function getChartBarState(
  data?: ChartPt[],
  defaultColorClass = 'kd:bg-chart-series-1',
  stacked = false,
  maxScale?: number,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false
) {
  const rawRows = data || [];
  let max = 0;
  let total = 0;
  let maxSeriesCount = 1;

  for (const r of rawRows) {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    if (vals.length > maxSeriesCount) maxSeriesCount = vals.length;
    let rowSum = 0;
    for (const v of vals) {
      if (v > max) max = v;
      if (v > 0) rowSum += v;
      total += v;
    }
    if (stacked && rowSum > max) max = rowSum;
  }

  const scaleMax = maxScale && maxScale > 0 ? maxScale : max;
  const toPct = (val: number) => (scaleMax <= 0 || val < 0 ? '0%' : `${Math.min(100, (val / scaleMax) * 100)}%`);
  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const defaultFill = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:fill-') : 'kd:fill-chart-series-1';
  const defaultStroke = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:stroke-') : 'kd:stroke-chart-series-1';
  const resolvedColors = Array.from({ length: maxSeriesCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill)
  );
  const emptyMuted = new Set<number>();

  const rows = rawRows.map((r, rIdx) => {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const rowSum = vals.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);
    const primaryVal = stacked ? rowSum : (vals[0] ?? 0);
    const bars = vals.map((v, sIdx) => {
      const colors = resolvedColors[sIdx] ?? resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill);
      const sName = seriesNames?.[sIdx];
      const pct = total > 0 ? Math.round((v / total) * 100) : 0;
      return {
        key: `${r.label || rIdx}-bar-${sIdx}`,
        value: v,
        displayValue: fmtVal(v),
        showDataLabel: !(hideZeroDataLabels && v === 0),
        height: toPct(v),
        seriesIndex: sIdx,
        seriesName: sName,
        colorClass: colors.bgClass,
        colorStyle: colors.bgStyle,
        tooltipText: resolveChartTooltip(
          r.tooltip,
          formatTooltip,
          { label: r.label, value: v, seriesIndex: sIdx, seriesName: sName, total: rowSum, percentage: pct },
          vals.length > 1 || sName
            ? `${r.label} • ${sName || `Series ${sIdx + 1}`}: ${fmtVal(v)} (Total: ${fmtVal(rowSum)})`
            : `${r.label}: ${fmtVal(v)}`
        ),
      };
    });
    return {
      key: `bar-row-${rIdx}`,
      label: r.label,
      value: primaryVal,
      displayValue: fmtVal(primaryVal),
      showDataLabel: !(hideZeroDataLabels && primaryVal === 0),
      height: toPct(primaryVal),
      sharedTooltip: buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, formatValue, defaultColorClass, emptyMuted, resolvedColors),
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: primaryVal, seriesIndex: 0, seriesName: seriesNames?.[0], total: rowSum },
        vals.length > 1
          ? `${r.label}: ${vals.map((v, i) => `${seriesNames?.[i] || `S${i + 1}`} ${fmtVal(v)}`).join(' • ')} (Total: ${fmtVal(rowSum)})`
          : `${r.label}: ${fmtVal(vals[0] ?? 0)}`
      ),
      bars,
    };
  });

  return {
    rows,
    max,
    total,
    barHeight: (val: number) => toPct(val),
  };
}

export function getChartLineAxisPoints(
  data?: ChartPt[],
  zoomRange?: readonly [number, number]
) {
  const rawRows = data || [];
  const count = rawRows.length;
  const hasZoom = Boolean(zoomRange && zoomRange.length >= 2 && count > 1);
  const rawStart = hasZoom && Number.isFinite(zoomRange![0]) ? Math.floor(zoomRange![0]) : 0;
  const rawEnd = hasZoom && Number.isFinite(zoomRange![1]) ? Math.floor(zoomRange![1]) : count;
  const winStart = hasZoom ? Math.max(0, Math.min(count - 1, Math.min(rawStart, rawEnd))) : 0;
  const winEnd = hasZoom ? Math.min(count, Math.max(winStart + 1, Math.max(rawStart, rawEnd))) : count;
  const winCount = Math.max(1, winEnd - winStart);
  return rawRows.map((r, i) => ({
    key: `pt-${i}`,
    label: r.label,
    inWindow: i >= winStart && i < winEnd,
    x: winCount > 1 ? Number((((i - winStart) / (winCount - 1)) * 100).toFixed(2)) : 50,
  }));
}

export function getChartLineState(
  data?: ChartPt[],
  defaultStroke = 'kd:stroke-chart-series-1',
  defaultFill = 'kd:fill-chart-series-1',
  maxScale?: number,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false,
  mutedSeries?: ReadonlyArray<number>,
  zoomRange?: readonly [number, number]
) {
  const rawRows = data || [];
  const count = rawRows.length;
  const mutedSet = new Set(mutedSeries || []);
  const hasZoom = Boolean(zoomRange && zoomRange.length >= 2 && count > 1);
  const rawStart = hasZoom && Number.isFinite(zoomRange![0]) ? Math.floor(zoomRange![0]) : 0;
  const rawEnd = hasZoom && Number.isFinite(zoomRange![1]) ? Math.floor(zoomRange![1]) : count;
  const winStart = hasZoom ? Math.max(0, Math.min(count - 1, Math.min(rawStart, rawEnd))) : 0;
  const winEnd = hasZoom ? Math.min(count, Math.max(winStart + 1, Math.max(rawStart, rawEnd))) : count;
  const winCount = Math.max(1, winEnd - winStart);
  let max = 0;
  let total = 0;
  let maxSeriesCount = 1;

  for (let rIdx = 0; rIdx < count; rIdx++) {
    const r = rawRows[rIdx]!;
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    if (vals.length > maxSeriesCount) maxSeriesCount = vals.length;
    if (rIdx < winStart || rIdx >= winEnd) continue;
    for (let sIdx = 0; sIdx < vals.length; sIdx++) {
      if (mutedSet.has(sIdx)) continue;
      const v = vals[sIdx]!;
      if (v > max) max = v;
      total += v;
    }
  }
  const scaleMax = maxScale && maxScale > 0 ? maxScale : (max > 0 ? max : 1);
  if (max <= 0) max = 1;
  const colWidth = winCount > 1 ? Number((100 / (winCount - 1)).toFixed(2)) : 100;
  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const toX = (idx: number) => (winCount > 1 ? Number((((idx - winStart) / (winCount - 1)) * 100).toFixed(2)) : 50);
  const resolvedColors = Array.from({ length: maxSeriesCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill)
  );
  const defaultTooltipBg = defaultFill.replace(/^(?:kd:)?fill-/, 'kd:bg-');

  const lines = Array.from({ length: maxSeriesCount }, (_, sIdx) => {
    const isMuted = mutedSet.has(sIdx);
    const pts = rawRows.map((r, i) => {
      const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
      const rawVal = vals[sIdx] ?? (sIdx === 0 ? vals[0] ?? 0 : 0);
      const val = isMuted ? 0 : rawVal;
      const x = toX(i);
      const y = isMuted ? 100 : 100 - Math.min(100, Math.max(0, (val / scaleMax) * 100));
      return { x, y, val };
    });
    const colors = resolvedColors[sIdx]!;
    const linePoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const linePath = getSmoothBezierPath(pts);
    const areaPath = getAreaPath(pts, 100);
    const firstX = pts[0]?.x ?? 0;
    const lastX = pts[pts.length - 1]?.x ?? 100;
    const areaPoints = pts.length === 0 ? '' : `${firstX},100 ${linePoints} ${lastX},100`;
    return {
      key: `series-line-${sIdx}`,
      gradientId: `chart-line-grad-${sIdx}`,
      seriesIndex: sIdx,
      seriesName: seriesNames?.[sIdx],
      muted: isMuted,
      linePoints,
      areaPoints,
      linePath,
      areaPath,
      strokeClass: colors.strokeClass,
      fillClass: colors.fillClass,
      textClass: colors.textClass,
      strokeStyle: colors.strokeStyle,
      fillStyle: colors.fillStyle,
    };
  });

  const points = rawRows.map((r, i) => {
    const inWindow = i >= winStart && i < winEnd;
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const x = toX(i);
    const primaryVal = vals[0] ?? 0;
    const y = 100 - Math.min(100, Math.max(0, (primaryVal / scaleMax) * 100));
    let minY = 100;
    let topColorClass = resolvedColors[0]!.bgClass;
    let topColorStyle = resolvedColors[0]!.bgStyle;
    const valuesList = vals.map((v, sIdx) => {
      const isMuted = mutedSet.has(sIdx);
      const colors = resolvedColors[sIdx] ?? resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill);
      const valY = isMuted ? 100 : 100 - Math.min(100, Math.max(0, (v / scaleMax) * 100));
      if (!isMuted && valY <= minY) {
        minY = valY;
        topColorClass = colors.bgClass;
        topColorStyle = colors.bgStyle;
      }
      const sName = seriesNames?.[sIdx];
      const seriesLabel = sName || `Series ${sIdx + 1}`;
      const fallback = vals.length > 1 || sName
        ? `${r.label} • ${seriesLabel}: ${fmtVal(v)}`
        : `${r.label}: ${fmtVal(v)}`;
      const pct = total > 0 ? Math.round((v / total) * 100) : 0;
      return {
        key: `${r.label || i}-val-${sIdx}`,
        value: v,
        displayValue: fmtVal(v),
        showDataLabel: inWindow && !isMuted && !(hideZeroDataLabels && v === 0),
        muted: isMuted || !inWindow,
        inWindow,
        x,
        y: valY,
        seriesIndex: sIdx,
        seriesName: sName,
        colorClass: colors.bgClass,
        bgStyle: colors.bgStyle,
        tooltipText: resolveChartTooltip(
          r.tooltip,
          formatTooltip,
          { label: r.label, value: v, pointIndex: i, seriesIndex: sIdx, seriesName: sName, total, percentage: pct },
          fallback
        ),
      };
    });
    return {
      key: `pt-${i}`,
      label: r.label,
      value: primaryVal,
      displayValue: fmtVal(primaryVal),
      showDataLabel: inWindow && !(hideZeroDataLabels && primaryVal === 0),
      inWindow,
      x,
      y,
      minY,
      tooltipBottom: Math.min(68, Math.max(4, 100 - minY)),
      topColorClass,
      topColorStyle,
      colWidth,
      sharedTooltip: buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, formatValue, defaultTooltipBg, mutedSet, resolvedColors),
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: primaryVal, pointIndex: i, seriesIndex: 0, seriesName: seriesNames?.[0], total },
        vals.length > 1
          ? `${r.label}: ${vals.map((v, idx) => `${seriesNames?.[idx] || `S${idx + 1}`} ${fmtVal(v)}`).join(' • ')}`
          : `${r.label}: ${fmtVal(primaryVal)}`
      ),
      valuesList,
    };
  });

  return {
    lines,
    points,
    dots: points.flatMap((p) => p.valuesList),
    linePoints: lines[0]?.linePoints ?? '',
    areaPoints: lines[0]?.areaPoints ?? '',
    max,
    total,
  };
}

export function getChartPieState(
  data?: ChartPt[],
  innerRadius = 0,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const rows = data || [];
  const ringRadius = innerRadius > 0 && innerRadius < 50 ? (50 + innerRadius) / 2 : 25;
  const ringWidth = innerRadius > 0 && innerRadius < 50 ? 50 - innerRadius : 50;
  const circumference = 2 * Math.PI * ringRadius;
  const total = rows.reduce((sum, r) => sum + (r.value ?? 0), 0);
  const hotspotRadius = innerRadius > 0 && innerRadius < 50 ? ringRadius : 28;
  const fmtVal = (v: number) => (typeof formatValue === 'function' ? formatValue(v) : String(v));
  let running = 0;
  const slices = rows.map((r, i) => {
    const val = r.value ?? 0;
    const fraction = total > 0 ? val / total : 0;
    const len = fraction * circumference;
    const offset = -running * circumference;
    const midFraction = running + fraction / 2;
    running += fraction;
    const angle = midFraction * 2 * Math.PI - Math.PI / 2;
    const pct = total > 0 ? Math.round(fraction * 100) : 0;
    const hx = 50 + hotspotRadius * Math.cos(angle);
    const hy = 50 + hotspotRadius * Math.sin(angle);
    return {
      key: `slice-${i}`,
      label: r.label,
      value: val,
      displayValue: fmtVal(val),
      fraction,
      percentage: pct,
      dashArray: `${len} ${circumference - len}`,
      dashOffset: String(offset),
      seriesIndex: i % 5,
      left: `${hx.toFixed(1)}%`,
      top: `${hy.toFixed(1)}%`,
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: val, total, percentage: pct, seriesIndex: i },
        `${r.label}: ${fmtVal(val)} (${pct}%)`
      ),
    };
  });
  return { ringRadius, ringWidth, slices, total, displayTotal: fmtVal(total) };
}

export function getChartHorizontalBarState(
  data?: ChartPt[],
  defaultColorClass = 'kd:bg-chart-series-1',
  maxScale = 100,
  valueSuffix = '%',
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false
) {
  const rawRows = data || [];
  let max = 0;
  let total = 0;
  let maxSeriesCount = 1;
  for (const r of rawRows) {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    if (vals.length > maxSeriesCount) maxSeriesCount = vals.length;
    for (const v of vals) {
      if (v > max) max = v;
      total += v;
    }
  }
  const scaleMax = maxScale > 0 ? Math.max(max, maxScale) : (max > 0 ? max : 100);
  const fmtVal = (v: number) => (typeof formatValue === 'function' ? formatValue(v) : `${v}${valueSuffix}`);
  const defaultFill = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:fill-') : 'kd:fill-chart-series-1';
  const defaultStroke = defaultColorClass ? defaultColorClass.replace(/^(?:kd:)?bg-/, 'kd:stroke-') : 'kd:stroke-chart-series-1';
  const colorCount = Math.max(maxSeriesCount, rawRows.length);
  const resolvedColors = Array.from({ length: colorCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx, defaultStroke, defaultFill)
  );
  const primaryColors = resolvedColors[0]!;
  const emptyMuted = new Set<number>();
  const rows = rawRows.map((r, idx) => {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const val = vals[0] ?? 0;
    const pct = scaleMax <= 0 || val <= 0 ? 0 : Math.min(100, Math.round((val / scaleMax) * 100));
    const sharePct = total <= 0 || val <= 0 ? 0 : Math.max(2, Math.round((val / total) * 100));
    const displayValue = fmtVal(val);
    const bars = vals.map((v, sIdx) => {
      const bPct = scaleMax <= 0 || v <= 0 ? 0 : Math.min(100, Math.round((v / scaleMax) * 100));
      const colors = resolvedColors[sIdx]!;
      const sName = seriesNames?.[sIdx];
      const bDisplay = fmtVal(v);
      return {
        key: `${r.label || idx}-hbar-${sIdx}`,
        value: v,
        displayValue: bDisplay,
        showDataLabel: !(hideZeroDataLabels && v === 0),
        width: `${bPct}%`,
        seriesIndex: sIdx,
        seriesName: sName,
        colorClass: colors.bgClass,
        colorStyle: colors.bgStyle,
        tooltipText: resolveChartTooltip(
          r.tooltip,
          formatTooltip,
          { label: r.label, value: v, total, percentage: bPct, seriesIndex: sIdx, seriesName: sName },
          vals.length > 1 || sName ? `${r.label} • ${sName || `Series ${sIdx + 1}`}: ${bDisplay}` : `${r.label}: ${bDisplay}`
        ),
      };
    });
    return {
      key: `hbar-${idx}`,
      label: r.label,
      value: val,
      displayValue,
      showDataLabel: !(hideZeroDataLabels && val === 0),
      width: `${pct}%`,
      shareWidth: `${sharePct}%`,
      colorClass: primaryColors.bgClass || SERIES_BG[idx % SERIES_BG.length]!,
      colorStyle: primaryColors.bgStyle,
      seriesColorClass: resolvedColors[idx]!.bgClass,
      bars,
      sharedTooltip: buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, fmtVal, defaultColorClass, emptyMuted, resolvedColors),
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: val, total, percentage: pct, seriesIndex: idx, seriesName: seriesNames?.[idx] },
        vals.length > 1
          ? `${r.label}: ${vals.map((v, sIdx) => `${seriesNames?.[sIdx] || `S${sIdx + 1}`} ${fmtVal(v)}`).join(' • ')}`
          : `${r.label}: ${displayValue}`
      ),
    };
  });
  return { rows, max, total };
}

export function getChartScatterState(
  data?: ChartScatterPt[],
  maxX = 100,
  maxY = 100,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false
) {
  const raw = data || [];
  const safeMaxX = maxX > 0 ? maxX : 100;
  const safeMaxY = maxY > 0 ? maxY : 100;
  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const points = raw.map((p, idx) => {
    const sIdx = p.series ?? 0;
    const colors = resolveSeriesColor(seriesColors?.[sIdx] ?? seriesColors?.[idx], sIdx);
    const sName = seriesNames?.[sIdx] ?? seriesNames?.[idx];
    const xPct = Math.min(100, Math.max(0, (p.x / safeMaxX) * 100));
    const yPct = 100 - Math.min(100, Math.max(0, (p.y / safeMaxY) * 100));
    const lbl = p.label || `(${fmtVal(p.x)}, ${fmtVal(p.y)})`;
    return {
      key: `scatter-${idx}`,
      label: lbl,
      x: p.x,
      y: p.y,
      showDataLabel: !(hideZeroDataLabels && p.y === 0),
      left: `${xPct.toFixed(1)}%`,
      top: `${yPct.toFixed(1)}%`,
      seriesIndex: sIdx % SERIES_BG.length,
      seriesName: sName,
      colorClass: colors.bgClass,
      colorStyle: colors.bgStyle,
      tooltipText: resolveChartTooltip(
        p.tooltip,
        formatTooltip,
        { label: lbl, value: p.y, x: p.x, y: p.y, seriesIndex: sIdx, seriesName: sName },
        p.label
          ? `${p.label}${sName ? ` • ${sName}` : ''}: (${fmtVal(p.x)}, ${fmtVal(p.y)})`
          : `${sName || `Series ${(sIdx % SERIES_BG.length) + 1}`}: (${fmtVal(p.x)}, ${fmtVal(p.y)})`
      ),
    };
  });
  return { points, maxX: safeMaxX, maxY: safeMaxY };
}

export function getChartRadarState(
  data?: ChartPt[],
  rings = 3,
  maxScale = 100,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string,
  seriesNames?: string[],
  seriesColors?: string[],
  hideZeroDataLabels = false,
  sharedTooltip = false
) {
  const rows = data || [];
  const n = rows.length;
  if (n < 3) {
    return {
      ringPolygons: [] as Array<{ key: string; points: string }>,
      spokes: [] as Array<{ key: string; x1: number; y1: number; x2: number; y2: number }>,
      axes: [] as Array<{ key: string; label: string; x: number; y: number }>,
      hotspots: [] as Array<{ key: string; left: string; top: string; tooltipText: string; sharedTooltip: SharedChartTooltip }>,
      series: [] as Array<{
        key: string;
        seriesName?: string;
        points: string;
        strokeClass: string;
        fillClass: string;
        strokeStyle?: string;
        fillStyle?: string;
        dots: Array<{ key: string; cx: number; cy: number; fillClass: string; fillStyle?: string; value: number; displayValue: string; showDataLabel: boolean }>;
      }>,
    };
  }
  const cx = 100;
  const cy = 100;
  const rMax = 62;
  const rLabel = 82;
  const safeRings = Math.max(1, rings || 3);
  const safeMax = maxScale > 0 ? maxScale : 100;

  let maxSeriesCount = 1;
  for (const r of rows) {
    if (r.values && r.values.length > maxSeriesCount) maxSeriesCount = r.values.length;
  }

  const angleAt = (i: number) => (2 * Math.PI * i) / n - Math.PI / 2;

  const ringPolygons = Array.from({ length: safeRings }, (_, rIdx) => {
    const radius = (rMax * (rIdx + 1)) / safeRings;
    const pts = rows
      .map((_, i) => {
        const a = angleAt(i);
        return `${(cx + radius * Math.cos(a)).toFixed(1)},${(cy + radius * Math.sin(a)).toFixed(1)}`;
      })
      .join(' ');
    return { key: `ring-${rIdx}`, points: pts };
  });

  const spokes = rows.map((_, i) => {
    const a = angleAt(i);
    return {
      key: `spoke-${i}`,
      x1: cx,
      y1: cy,
      x2: Number((cx + rMax * Math.cos(a)).toFixed(1)),
      y2: Number((cy + rMax * Math.sin(a)).toFixed(1)),
    };
  });

  const axes = rows.map((r, i) => {
    const a = angleAt(i);
    return {
      key: `axis-${i}`,
      label: r.label,
      x: Number((cx + rLabel * Math.cos(a)).toFixed(1)),
      y: Number((cy + rLabel * Math.sin(a)).toFixed(1)),
    };
  });

  const fmtVal = (v: number) => formatChartValue(v, formatValue);
  const resolvedColors = Array.from({ length: maxSeriesCount }, (_, sIdx) =>
    resolveSeriesColor(seriesColors?.[sIdx], sIdx)
  );
  const emptyMuted = new Set<number>();
  const hotspots = rows.map((r, i) => {
    const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
    const primaryVal = vals[0] ?? 0;
    const ratio = Math.min(1, Math.max(0, primaryVal / safeMax));
    const a = angleAt(i);
    const hx = cx + rMax * ratio * Math.cos(a);
    const hy = cy + rMax * ratio * Math.sin(a);
    const shared = buildSharedTooltipData(r.label, vals, seriesNames, seriesColors, formatValue, undefined, emptyMuted, resolvedColors);
    const defaultTip = sharedTooltip
      ? formatSharedTooltipText(shared)
      : vals.length > 1
        ? `${r.label}: ${vals.map((v, idx) => `${seriesNames?.[idx] || `S${idx + 1}`} ${fmtVal(v)}`).join(' • ')}`
        : seriesNames?.[0]
          ? `${r.label} • ${seriesNames[0]}: ${fmtVal(primaryVal)}`
          : `${r.label}: ${fmtVal(primaryVal)}`;
    return {
      key: `radar-hotspot-${i}`,
      left: `${(hx / 2).toFixed(1)}%`,
      top: `${(hy / 2).toFixed(1)}%`,
      sharedTooltip: shared,
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: primaryVal, seriesIndex: 0, seriesName: seriesNames?.[0], percentage: Math.round(ratio * 100) },
        defaultTip
      ),
    };
  });

  const series = Array.from({ length: maxSeriesCount }, (_, sIdx) => {
    const colors = resolvedColors[sIdx]!;
    const dots = rows.map((r, i) => {
      const vals = r.values && r.values.length > 0 ? r.values : [r.value ?? 0];
      const val = vals[sIdx] ?? 0;
      const ratio = Math.min(1, Math.max(0, val / safeMax));
      const a = angleAt(i);
      return {
        key: `radar-dot-${sIdx}-${i}`,
        cx: Number((cx + rMax * ratio * Math.cos(a)).toFixed(1)),
        cy: Number((cy + rMax * ratio * Math.sin(a)).toFixed(1)),
        fillClass: colors.fillClass,
        fillStyle: colors.fillStyle,
        value: val,
        displayValue: fmtVal(val),
        showDataLabel: !(hideZeroDataLabels && val === 0),
      };
    });
    const points = dots.map((d) => `${d.cx},${d.cy}`).join(' ');
    return {
      key: `radar-series-${sIdx}`,
      seriesName: seriesNames?.[sIdx],
      points,
      strokeClass: colors.strokeClass,
      fillClass: colors.fillClass,
      strokeStyle: colors.strokeStyle,
      fillStyle: colors.fillStyle,
      dots,
    };
  });

  return { ringPolygons, spokes, axes, hotspots, series };
}

export function getChartGaugeState(
  value = 0,
  min = 0,
  max = 100,
  customTooltip?: string | ((ctx: ChartTooltipContext) => string),
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const num = Number(value);
  const safeVal = Number.isFinite(num) ? num : 0;
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max > safeMin ? max : 100;
  const span = safeMax - safeMin;
  const rawPct = span > 0 ? ((safeVal - safeMin) / span) * 100 : 0;
  const percentage = Math.min(100, Math.max(0, Math.round(rawPct)));
  const radius = 44;
  const arcLen = Math.PI * radius;
  const filledLen = (percentage / 100) * arcLen;
  const displayValue = typeof formatValue === 'function' ? formatValue(percentage) : `${percentage}%`;
  const tooltipText = resolveChartTooltip(
    customTooltip,
    formatTooltip,
    { label: 'Gauge', value: safeVal, total: safeMax, percentage },
    `${safeVal} / ${safeMax} (${percentage}%)`
  );
  return {
    percentage,
    arcPath: 'M 16 58 A 44 44 0 0 1 104 58',
    dashArray: `${filledLen.toFixed(2)} ${arcLen.toFixed(2)}`,
    displayValue,
    minLabel: String(safeMin),
    maxLabel: String(safeMax),
    tooltipText,
  };
}

export function getChartFunnelState(
  data?: ChartPt[],
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const raw = data || [];
  let max = 0;
  let total = 0;
  for (const r of raw) {
    const v = r.value ?? (r.values && r.values[0]) ?? 0;
    if (v > max) max = v;
    total += v;
  }
  const steps = raw.map((r, idx) => {
    const val = r.value ?? (r.values && r.values[0]) ?? 0;
    const pct = max <= 0 || val <= 0 ? 0 : Math.max(6, Math.min(100, Math.round((val / max) * 100)));
    const displayValue = typeof formatValue === 'function' ? formatValue(val) : val.toLocaleString('en-US');
    return {
      key: `funnel-${idx}`,
      label: r.label,
      value: val,
      displayValue,
      width: `${pct}%`,
      colorClass: SERIES_BG[idx % SERIES_BG.length]!,
      tooltipText: resolveChartTooltip(
        r.tooltip,
        formatTooltip,
        { label: r.label, value: val, total, percentage: pct, seriesIndex: idx },
        `${r.label}: ${displayValue} (${pct}%)`
      ),
    };
  });
  return { steps, max, total };
}

export function getChartWaterfallState(
  data?: ChartWaterfallPt[],
  maxScale?: number,
  formatTooltip?: (ctx: ChartTooltipContext) => string,
  formatValue?: (val: number) => string
) {
  const raw = data || [];
  let running = 0;
  let maxPeak = 0;

  const computed = raw.map((item, idx) => {
    const val = item.value ?? 0;
    let start = 0;
    let end = val;
    if (idx === 0) {
      start = 0;
      end = val;
      running = val;
    } else if (item.isTotal) {
      start = 0;
      end = val !== 0 ? val : running;
      running = end;
    } else {
      start = running;
      end = running + val;
      running = end;
    }
    const peak = Math.max(Math.abs(start), Math.abs(end));
    if (peak > maxPeak) maxPeak = peak;
    const kind = idx === 0 || item.isTotal ? 'total' : val >= 0 ? 'positive' : 'negative';
    const colorClass =
      kind === 'total'
        ? 'kd:bg-chart-series-1'
        : kind === 'positive'
          ? 'kd:bg-chart-series-2'
          : 'kd:bg-chart-series-4';
    return { item, idx, val, start, end, kind, colorClass };
  });

  const scaleMax = maxScale && maxScale > 0 ? maxScale : Math.max(1, maxPeak);

  const bars = computed.map(({ item, idx, val, start, end, kind, colorClass }) => {
    const low = Math.max(0, Math.min(start, end));
    const span = Math.abs(end - start);
    const bottomPct = Math.min(100, Math.max(0, (low / scaleMax) * 100));
    const heightPct = scaleMax <= 0 || span <= 0 ? 0 : Math.min(100 - bottomPct, Math.max(3, (span / scaleMax) * 100));
    const rawDisp = kind === 'total' ? end : val;
    const displayValue =
      typeof formatValue === 'function'
        ? formatValue(rawDisp)
        : kind === 'total'
          ? String(end)
          : val >= 0
            ? `+${val}`
            : String(val);
    return {
      key: `wf-${idx}`,
      label: item.label,
      value: val,
      displayValue,
      bottom: `${bottomPct.toFixed(1)}%`,
      height: `${heightPct.toFixed(1)}%`,
      kind,
      colorClass,
      tooltipText: resolveChartTooltip(
        item.tooltip,
        formatTooltip,
        { label: item.label, value: rawDisp, total: end, kind },
        kind === 'total' ? `${item.label}: ${displayValue}` : `${item.label}: ${displayValue} (Total: ${end})`
      ),
    };
  });

  return { bars, max: scaleMax, netTotal: running };
}

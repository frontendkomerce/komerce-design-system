import { getPaginationEntries } from './core-date.js';

export interface CrumbItem { label: string; href?: string; }
export interface CrumbEntry { key: string; label: string; href: string; isEllipsis: boolean; isCurrent: boolean; originalIndex: number; }

export function getBreadcrumbState(props: { items?: CrumbItem[]; type?: string; showEllipsis?: boolean; maxItems?: number }): CrumbEntry[] {
  const all = props.items || [];
  const total = all.length;
  const rows: CrumbEntry[] = [];
  if (total === 0) return rows;
  let start = 0;
  const end = total - 1;
  let collapsed = false;
  if (props.type === '1') start = total - 1;
  else if (props.type === '2') start = total > 1 ? total - 2 : total - 1;
  else if (props.showEllipsis && total > (props.maxItems || 4)) collapsed = true;
  if (!collapsed) {
    for (let i = start; i <= end; i++) {
      rows.push({ key: `crumb-${i}`, label: all[i]!.label, href: all[i]!.href || '#', isEllipsis: false, isCurrent: i === end, originalIndex: i });
    }
    return rows;
  }
  rows.push({ key: 'crumb-first', label: all[0]!.label, href: all[0]!.href || '#', isEllipsis: false, isCurrent: false, originalIndex: 0 });
  rows.push({ key: 'crumb-ellipsis', label: '...', href: '#', isEllipsis: true, isCurrent: false, originalIndex: -1 });
  for (let i = end - 1; i <= end; i++) {
    rows.push({ key: `crumb-${i}`, label: all[i]!.label, href: all[i]!.href || '#', isEllipsis: false, isCurrent: i === end, originalIndex: i });
  }
  return rows;
}

export function getPaginationState(currentPage = 1, totalPages = 1, getPageAriaLabel?: (page: number) => string) {
  const total = totalPages > 0 ? totalPages : 1;
  const current = Math.min(Math.max(1, currentPage || 1), total);
  const entries = getPaginationEntries(current, total).map((e) => ({
    ...e,
    ariaLabel: e.isEllipsis ? undefined : (typeof getPageAriaLabel === 'function' ? getPageAriaLabel(e.page) : `Page ${e.label}`),
  }));
  return { current, total, canPrev: current > 1, canNext: current < total, entries };
}

export function getStepperStepState(index: number, current = 1, total = 0) {
  const pos = index + 1;
  return {
    isCompleted: pos < current,
    isCurrent: pos === current,
    isLast: index === total - 1,
    stepKey: pos < current ? 'completed' : pos === current ? 'active' : 'upcoming',
    prevCompleted: index < current,
  };
}

export function getProgressState(value = 0, label?: string | ((percentage: number) => string)) {
  const percentage = Math.min(100, Math.max(0, value || 0));
  const resolvedLabel = typeof label === 'function' ? label(percentage) : (label ?? 'Progress');
  return { percentage, barStyle: { width: `${percentage}%` }, resolvedLabel };
}

export function getAvatarState(props: { showStatus?: boolean; status?: string; alt?: string; initialsText?: string }) {
  const baseName = props.alt || props.initialsText || 'Avatar';
  const accessibleName = props.showStatus && props.status ? `${baseName} (${props.status})` : baseName;
  return { accessibleName };
}

export type ListMarkerType =
  | 'dot'
  | 'disc'
  | 'circle'
  | 'square'
  | 'decimal'
  | 'lower-alpha'
  | 'upper-alpha'
  | 'lower-roman'
  | 'upper-roman'
  | 'check'
  | 'dash'
  | 'none';

export type ListDotTone =
  | 'series-1'
  | 'series-2'
  | 'series-3'
  | 'primary'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'muted'
  | 'none';

export type ListSize = 'sm' | 'md' | 'lg';

const ROMAN_PAIRS: ReadonlyArray<readonly [number, string]> = [
  [1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'],
  [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'],
  [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i'],
];

function toAlphaMarker(n: number): string {
  let num = Math.max(1, Math.floor(n));
  let out = '';
  while (num > 0) {
    num -= 1;
    out = String.fromCharCode(97 + (num % 26)) + out;
    num = Math.floor(num / 26);
  }
  return out;
}

function toRomanMarker(n: number): string {
  const num = Math.max(1, Math.floor(n));
  if (num > 3999) return String(num);
  let rem = num;
  let out = '';
  for (const [val, sym] of ROMAN_PAIRS) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

export function formatListMarker(markerType?: ListMarkerType | string, index?: number): string {
  const rawIdx = typeof index === 'number' && Number.isFinite(index) ? Math.max(1, Math.floor(index)) : 1;
  switch (markerType) {
    case 'decimal':
      return `${rawIdx}.`;
    case 'lower-alpha':
      return `${toAlphaMarker(rawIdx)}.`;
    case 'upper-alpha':
      return `${toAlphaMarker(rawIdx).toUpperCase()}.`;
    case 'lower-roman':
      return `${toRomanMarker(rawIdx)}.`;
    case 'upper-roman':
      return `${toRomanMarker(rawIdx).toUpperCase()}.`;
    case 'disc':
      return '•';
    case 'circle':
      return '◦';
    case 'square':
      return '▪';
    case 'dash':
      return '–';
    case 'check':
      return '✓';
    default:
      return '';
  }
}

const DOT_TONE_BG: Record<string, string> = {
  'series-1': 'bg-chart-series-1',
  'series-2': 'bg-chart-series-2',
  'series-3': 'bg-chart-series-3',
  primary: 'bg-primary-default',
  success: 'bg-success-default',
  warning: 'bg-warning-default',
  destructive: 'bg-destructive-default',
  muted: 'bg-foreground-muted',
};

const DOT_TONE_TEXT: Record<string, string> = {
  'series-1': 'text-foreground-default',
  'series-2': 'text-foreground-muted',
  'series-3': 'text-foreground-subtle',
  primary: 'text-primary-default',
  success: 'text-success-default',
  warning: 'text-warning-default',
  destructive: 'text-destructive-default',
  muted: 'text-foreground-muted',
};

export function getListItemState(props: {
  markerType?: ListMarkerType | string;
  marker?: unknown;
  index?: number;
  badge?: string;
  dotTone?: ListDotTone | string;
  size?: ListSize | string;
}) {
  const markerType = (props.markerType || 'dot') as ListMarkerType;
  const dotTone = (props.dotTone || 'series-1') as ListDotTone;
  const size: ListSize = props.size === 'md' || props.size === 'lg' ? props.size : 'sm';
  const hasCustomMarker = props.marker !== undefined && props.marker !== null && props.marker !== '';
  const hasBadge = Boolean(!hasCustomMarker && props.badge && props.badge !== '');
  const isHidden = !hasCustomMarker && !hasBadge && (markerType === 'none' || dotTone === 'none');
  const isDot = !hasCustomMarker && !hasBadge && !isHidden && markerType === 'dot';
  const isCheck = !hasCustomMarker && !hasBadge && !isHidden && markerType === 'check';
  const isOrdered =
    markerType === 'decimal' ||
    markerType === 'lower-alpha' ||
    markerType === 'upper-alpha' ||
    markerType === 'lower-roman' ||
    markerType === 'upper-roman';
  const hasExplicitIndex = typeof props.index === 'number' && Number.isFinite(props.index) && props.index > 0;
  const useCssCounter = !hasCustomMarker && !hasBadge && !isHidden && isOrdered && !hasExplicitIndex;
  const markerText = !hasCustomMarker && !hasBadge && !isHidden && !isDot ? formatListMarker(markerType, props.index) : '';
  return {
    markerType,
    dotTone,
    size,
    hasCustomMarker,
    hasBadge,
    isHidden,
    isDot,
    isCheck,
    isOrdered,
    hasExplicitIndex,
    useCssCounter,
    markerText,
    dotBgClass: DOT_TONE_BG[dotTone] || 'bg-chart-series-1',
    toneTextClass: DOT_TONE_TEXT[dotTone] || 'text-foreground-default',
    dotSizeClass: size === 'lg' ? 'h-2.5 w-2.5' : size === 'md' ? 'h-2 w-2' : 'h-1.5 w-1.5',
    titleTextClass: size === 'lg' ? 'text-base' : size === 'md' ? 'text-sm' : 'text-xs',
    descTextClass: size === 'lg' ? 'text-sm' : 'text-xs',
    badgeSizeClass: size === 'lg' ? 'h-6 px-2 text-sm' : size === 'md' ? 'h-5 px-1.5 text-xs' : 'h-5 px-1 py-0.5 text-xs',
    rowGapClass: size === 'lg' ? 'gap-3' : size === 'md' ? 'gap-2.5' : 'gap-2',
  };
}

import { getPaginationEntries } from './core-date.js';
import { sanitizeHref } from './core-url.js';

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
  const entries = getPaginationEntries(current, total).map((e) => Object.assign({}, e, {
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
  'series-1': 'kd:bg-chart-series-1',
  'series-2': 'kd:bg-chart-series-2',
  'series-3': 'kd:bg-chart-series-3',
  primary: 'kd:bg-primary-default',
  success: 'kd:bg-success-default',
  warning: 'kd:bg-warning-default',
  destructive: 'kd:bg-destructive-default',
  muted: 'kd:bg-foreground-muted',
};

const DOT_TONE_TEXT: Record<string, string> = {
  'series-1': 'kd:text-foreground-default',
  'series-2': 'kd:text-foreground-muted',
  'series-3': 'kd:text-foreground-subtle',
  primary: 'kd:text-primary-default',
  success: 'kd:text-success-default',
  warning: 'kd:text-warning-default',
  destructive: 'kd:text-destructive-default',
  muted: 'kd:text-foreground-muted',
};

export function getListItemState(props: {
  markerType?: ListMarkerType | string;
  marker?: unknown;
  index?: number;
  dotTone?: ListDotTone | string;
  size?: ListSize | string;
}) {
  const markerType = (props.markerType || 'dot') as ListMarkerType;
  const dotTone = (props.dotTone || 'series-1') as ListDotTone;
  const size: ListSize = props.size === 'md' || props.size === 'lg' ? props.size : 'sm';
  const hasCustomMarker = props.marker !== undefined && props.marker !== null && props.marker !== '';
  const isHidden = !hasCustomMarker && (markerType === 'none' || dotTone === 'none');
  const isDot = !hasCustomMarker && !isHidden && markerType === 'dot';
  const isCheck = !hasCustomMarker && !isHidden && markerType === 'check';
  const isOrdered =
    markerType === 'decimal' ||
    markerType === 'lower-alpha' ||
    markerType === 'upper-alpha' ||
    markerType === 'lower-roman' ||
    markerType === 'upper-roman';
  const hasExplicitIndex = typeof props.index === 'number' && Number.isFinite(props.index) && props.index > 0;
  const useCssCounter = !hasCustomMarker && !isHidden && isOrdered && !hasExplicitIndex;
  const markerText = !hasCustomMarker && !isHidden && !isDot ? formatListMarker(markerType, props.index) : '';
  return {
    markerType,
    dotTone,
    size,
    hasCustomMarker,
    isHidden,
    isDot,
    isCheck,
    isOrdered,
    hasExplicitIndex,
    useCssCounter,
    markerText,
    dotBgClass: DOT_TONE_BG[dotTone] || 'kd:bg-chart-series-1',
    toneTextClass: DOT_TONE_TEXT[dotTone] || 'kd:text-foreground-default',
    dotSizeClass: size === 'lg' ? 'kd:h-2.5 kd:w-2.5' : size === 'md' ? 'kd:h-2 kd:w-2' : 'kd:h-1.5 kd:w-1.5',
    titleTextClass: size === 'lg' ? 'kd:text-base' : size === 'md' ? 'kd:text-sm' : 'kd:text-xs',
    rowGapClass: size === 'lg' ? 'kd:gap-3' : size === 'md' ? 'kd:gap-2.5' : 'kd:gap-2',
  };
}

export function getMenuClass(orientation: 'vertical' | 'horizontal' = 'vertical', className = ''): string {
  const base = orientation === 'horizontal' ? 'kd:flex kd:flex-row kd:flex-wrap kd:items-center kd:gap-1' : 'kd:flex kd:w-full kd:flex-col kd:gap-1';
  return className ? `${base} ${className}` : base;
}

export function getMenuButtonClass(opts: {
  variant?: 'primary' | 'muted';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  hasActiveChild?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  className?: string;
}): string {
  const variant = opts.variant || 'muted';
  const size = opts.size || 'md';
  const sizeCls = size === 'sm' ? 'kd:px-2 kd:py-1.5 kd:text-xs' : size === 'lg' ? 'kd:px-3 kd:py-3 kd:text-sm' : 'kd:px-2 kd:py-3 kd:text-sm';
  const alignCls = opts.showLabel === false ? 'kd:justify-center' : 'kd:justify-start';
  const stateCls = opts.disabled ? 'kd:opacity-50 kd:cursor-not-allowed kd:pointer-events-none' : 'kd:cursor-pointer';
  let colorCls: string;
  if (opts.active) {
    colorCls = variant === 'primary'
      ? 'kd:bg-primary-default kd:text-kd-primary-foreground kd:font-medium'
      : 'kd:bg-background-muted kd:text-foreground-default kd:font-medium';
  } else if (opts.hasActiveChild) {
    colorCls = variant === 'primary'
      ? (opts.disabled
        ? 'kd:bg-primary-subtle kd:text-primary-subtle-foreground kd:font-medium'
        : 'kd:bg-primary-subtle kd:text-primary-subtle-foreground kd:font-medium kd:hover:bg-primary-subtle kd:active:bg-background-muted')
      : (opts.disabled
        ? 'kd:bg-background-subtle kd:text-foreground-default kd:font-medium'
        : 'kd:bg-background-subtle kd:text-foreground-default kd:font-medium kd:hover:bg-background-muted kd:active:bg-background-interactive');
  } else if (variant === 'primary') {
    colorCls = opts.disabled
      ? 'kd:font-normal kd:text-foreground-default'
      : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-interactive kd:active:bg-background-muted';
  } else {
    colorCls = opts.disabled
      ? 'kd:font-normal kd:text-foreground-default'
      : 'kd:font-normal kd:text-foreground-default kd:hover:bg-background-muted kd:active:bg-background-interactive';
  }
  const base = `kd:flex kd:w-full kd:items-center ${alignCls} kd:gap-2 kd:rounded-kd-lg ${sizeCls} kd:text-left kd:select-none kd:transition-colors kd:motion-reduce:transition-none kd:duration-150 kd:[&>svg]:text-current kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary ${stateCls} ${colorCls}`;
  return opts.className ? `${base} ${opts.className}` : base;
}

export function getMenuBadgeClass(opts: { variant?: 'default' | 'inverse'; active?: boolean; parentVariant?: 'primary' | 'muted'; className?: string }): string {
  const isInverse = opts.variant === 'inverse' || (Boolean(opts.active) && opts.parentVariant === 'primary');
  const colorCls = isInverse ? 'kd:bg-kd-primary-foreground kd:text-foreground-default' : 'kd:bg-primary-default kd:text-foreground-inverse';
  const base = `kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-xl kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:leading-none ${colorCls}`;
  return opts.className ? `${base} ${opts.className}` : base;
}

export function getMenuSubClass(layout: 'inline' | 'dropdown' = 'inline', className = ''): string {
  const base = layout === 'dropdown'
    ? 'kd:absolute kd:left-0 kd:top-full kd:z-40 kd:mt-1 kd:flex kd:min-w-48 kd:flex-col kd:gap-1 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-1.5 kd:shadow-md'
    : 'kd:ml-4 kd:flex kd:flex-col kd:gap-1 kd:border-l kd:border-border-default kd:py-1 kd:pl-2 kd:text-sm kd:text-foreground-default';
  return className ? `${base} ${className}` : base;
}

export function getMenuSafeHref(href?: string, disabled?: boolean): string {
  if (disabled || !href) return '';
  return sanitizeHref(href);
}

export function getMenuSafeRel(target?: string, rel?: string): string | undefined {
  if (rel) return rel;
  return target === '_blank' ? 'noopener noreferrer' : undefined;
}

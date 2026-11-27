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

export function getMenuClass(orientation: 'vertical' | 'horizontal' = 'vertical', className = ''): string {
  const base = orientation === 'horizontal' ? 'flex flex-row flex-wrap items-center gap-1' : 'flex w-full flex-col gap-1';
  return className ? `${base} ${className}` : base;
}

export function getMenuButtonClass(opts: {
  variant?: 'primary' | 'muted';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  className?: string;
}): string {
  const variant = opts.variant || 'muted';
  const size = opts.size || 'md';
  const sizeCls = size === 'sm' ? 'px-2 py-1.5 text-xs' : size === 'lg' ? 'px-3 py-3 text-sm' : 'px-2 py-3 text-sm';
  const alignCls = opts.showLabel === false ? 'justify-center' : 'justify-start';
  const stateCls = opts.disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer';
  let colorCls: string;
  if (opts.active) {
    colorCls = variant === 'primary'
      ? 'bg-primary-default text-kd-primary-foreground font-medium'
      : 'bg-background-muted text-foreground-default font-medium';
  } else if (variant === 'primary') {
    colorCls = opts.disabled
      ? 'font-normal text-foreground-default'
      : 'font-normal text-foreground-default hover:bg-background-interactive active:bg-background-muted';
  } else {
    colorCls = opts.disabled
      ? 'font-normal text-foreground-default'
      : 'font-normal text-foreground-default hover:bg-background-muted active:bg-background-interactive';
  }
  const base = `flex w-full items-center ${alignCls} gap-2 rounded-kd-lg ${sizeCls} text-left select-none transition-colors motion-reduce:transition-none duration-150 [&>svg]:text-current focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary ${stateCls} ${colorCls}`;
  return opts.className ? `${base} ${opts.className}` : base;
}

export function getMenuBadgeClass(opts: { variant?: 'default' | 'inverse'; active?: boolean; parentVariant?: 'primary' | 'muted'; className?: string }): string {
  const isInverse = opts.variant === 'inverse' || (Boolean(opts.active) && opts.parentVariant === 'primary');
  const colorCls = isInverse ? 'bg-kd-primary-foreground text-foreground-default' : 'bg-primary-default text-foreground-inverse';
  const base = `inline-flex shrink-0 items-center justify-center rounded-kd-xl px-2 py-0.5 text-xs font-medium leading-none ${colorCls}`;
  return opts.className ? `${base} ${opts.className}` : base;
}

export function getMenuSubClass(layout: 'inline' | 'dropdown' = 'inline', className = ''): string {
  const base = layout === 'dropdown'
    ? 'absolute left-0 top-full z-40 mt-1 flex min-w-48 flex-col gap-1 rounded-kd-xl border border-border-default bg-background-default p-1.5 shadow-md'
    : 'ml-4 flex flex-col gap-1 border-l border-border-default py-1 pl-2 text-sm text-foreground-default';
  return className ? `${base} ${className}` : base;
}

export function getMenuSafeHref(href?: string, disabled?: boolean): string {
  if (disabled || !href) return '';
  return sanitizeHref(href);
}

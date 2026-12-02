import { observeDropdownChipOverflow } from './core-a11y.js';
import { getChartLineAxisPoints, getChartLineState } from './core-chart.js';
import { isChartZoomed, resolveChartYScale } from './core-chart-series.js';
import { getDropdownState } from './core-views.js';
import { composeControllers, floatingOutsideEffect, isDomEventLike, openField, valueField, checkedField, type ControllerSpec } from './core-controller.js';

/** Selection, paging and sorting specs shared by dropdowns, radios, tables and charts. */
export const radioField: ControllerSpec = {
  keys: ['checked'],
  handlers: ({ raw, update }) => ({
    onValueChange: (val: any) => { update({ value: val, checked: true }); raw.onValueChange?.(val); },
    onChange: (val: any) => {
      if (isDomEventLike(val)) { raw.onChange?.(val); return; }
      update({ value: val, checked: true });
      raw.onChange?.(val);
      raw.onValueChange?.(val);
    },
  }),
};

function dedupeValues(arr: unknown): string[] {
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  for (const item of arr) {
    const s = String(item ?? '');
    if (s !== '' && !out.includes(s)) out.push(s);
  }
  return out;
}

export function syncDropdownSearchFilter(
  listboxOrId: unknown,
  query: string,
  filterLocal = true
): number {
  if (filterLocal === false) return -1;
  const listbox =
    typeof listboxOrId === 'string'
      ? typeof document !== 'undefined' && listboxOrId
        ? document.getElementById(listboxOrId)
        : null
      : (listboxOrId as { querySelectorAll?: (sel: string) => ArrayLike<any> } | null);
  if (!listbox || typeof listbox.querySelectorAll !== 'function') return -1;
  const q = (query || '').trim().toLowerCase();
  let visible = 0;
  const nodes = Array.from(listbox.querySelectorAll('[role="option"]'));
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const text = (el.textContent || '').trim().toLowerCase();
    const val = (el.getAttribute?.('data-value') || '').trim().toLowerCase();
    const match = q === '' || text.includes(q) || (val !== '' && val.includes(q));
    el.hidden = !match;
    if (el.style) el.style.display = match ? '' : 'none';
    if (match) visible += 1;
  }
  return visible;
}

function scheduleDropdownFilter(resolved: Record<string, any>, query: string): void {
  if (resolved.filterLocal === false || !resolved.id) return;
  const listboxId = `${resolved.id}-listbox`;
  syncDropdownSearchFilter(listboxId, query, true);
  if (typeof queueMicrotask === 'function') {
    queueMicrotask(() => syncDropdownSearchFilter(listboxId, query, true));
  }
}

export const searchSelectField: ControllerSpec = {
  keys: ['values', 'searchQuery', 'searchValue'],
  resolve: ({ resolved }) => {
    if (resolved.multiple && !Array.isArray(resolved.values)) resolved.values = [];
    resolved.snapshot = getDropdownState(resolved);
  },
  effects: ({ resolved }) => [
    floatingOutsideEffect(resolved),
    {
      key: 'chip-overflow',
      active: true,
      deps: [],
      run: (el) => (el ? observeDropdownChipOverflow(el) : undefined),
    },
  ],
  handlers: ({ raw, resolved, update }) => ({
    onOpenChange: (open: boolean) => {
      update({ open, ...(!open ? { searchQuery: '', searchValue: '' } : {}) });
      scheduleDropdownFilter(resolved, open ? String(resolved.searchQuery || '') : '');
      raw.onOpenChange?.(open);
      if (!open) raw.onBlur?.();
    },
    onSearchChange: (query: string) => {
      update({ searchQuery: query, searchValue: query });
      scheduleDropdownFilter(resolved, query);
      raw.onSearchChange?.(query);
    },
    onSelect: (val: any) => {
      if (isDomEventLike(val)) { raw.onSelect?.(val); return; }
      if (resolved.multiple) {
        const current = dedupeValues(resolved.values);
        const strVal = String(val ?? '');
        const exists = current.includes(strVal);
        let nextValues: string[];
        if (exists) {
          nextValues = current.filter((v) => v !== strVal);
        } else {
          const max = typeof resolved.maxSelected === 'number' && resolved.maxSelected > 0 ? resolved.maxSelected : 0;
          if (max > 0 && current.length >= max) return;
          nextValues = [...current, strVal];
        }
        const shouldClose = resolved.closeOnSelect === true;
        update({ values: nextValues, ...(shouldClose ? { open: false, searchQuery: '', searchValue: '' } : {}) });
        if (shouldClose) scheduleDropdownFilter(resolved, '');
        raw.onSelect?.(strVal);
        raw.onValuesChange?.(nextValues);
        if (shouldClose) raw.onOpenChange?.(false);
        return;
      }
      const shouldClose = resolved.closeOnSelect !== false;
      update({ value: val, ...(shouldClose ? { open: false, searchQuery: '', searchValue: '' } : {}) });
      if (shouldClose) scheduleDropdownFilter(resolved, '');
      raw.onSelect?.(val);
      raw.onValueChange?.(val);
      if (shouldClose) raw.onOpenChange?.(false);
    },
    onRemoveValue: (val: string) => {
      const current = dedupeValues(resolved.values);
      const strVal = String(val ?? '');
      const nextValues = current.filter((v) => v !== strVal);
      update({ values: nextValues });
      raw.onValuesChange?.(nextValues);
    },
  }),
};

export const tableRowCheckField: ControllerSpec = {
  keys: ['checked'],
  handlers: ({ raw, update }) => ({
    onCheckedChange: (checked: boolean) => { update({ checked }); raw.onCheckedChange?.(checked); },
    onSelect: (val: any, checked?: boolean) => {
      if (typeof checked === 'boolean') update({ checked });
      raw.onSelect?.(val, checked);
    },
  }),
};

export const tableRowExpandField: ControllerSpec = {
  keys: ['expanded'],
  handlers: ({ raw, resolved, update }) => ({
    onToggle: () => {
      const next = !resolved.expanded;
      update({ expanded: next });
      raw.onToggle?.();
      raw.onExpandedChange?.(next);
    },
    onExpandedChange: (expanded: boolean) => {
      update({ expanded });
      raw.onExpandedChange?.(expanded);
    },
  }),
};

export const pageField: ControllerSpec = {
  keys: ['currentPage', 'pageSize'],
  handlers: ({ raw, update }) => ({
    onPageChange: (page: number) => { update({ currentPage: page }); raw.onPageChange?.(page); },
    onPageSizeChange: (size: number) => { update({ pageSize: size, currentPage: 1 }); raw.onPageSizeChange?.(size); },
  }),
};

export const sortField: ControllerSpec = {
  keys: ['sortDirection'],
  handlers: ({ raw, resolved, update }) => ({
    onSort: () => {
      const cur = resolved.sortDirection || 'none';
      update({ sortDirection: cur === 'asc' ? 'desc' : cur === 'desc' ? 'none' : 'asc' });
      raw.onSort?.();
    },
  }),
};

export const zoomField: ControllerSpec = {
  keys: ['zoomRange'],
  handlers: ({ raw, update }) => ({
    onZoomRangeChange: (range: any) => { update({ zoomRange: range }); raw.onZoomRangeChange?.(range); },
  }),
};

export const radioButtonController = /* @__PURE__ */ composeControllers(valueField, radioField);
export const inputDropdownController = /* @__PURE__ */ composeControllers(valueField, openField, searchSelectField);
export const tableCheckboxHeaderCellController = /* @__PURE__ */ composeControllers(checkedField, tableRowCheckField);
export const tableCheckboxBodyCellController = /* @__PURE__ */ composeControllers(checkedField, tableRowCheckField);
export const paginationController = pageField;
export const tableHeaderCellController = sortField;
export const tableExpandCellController = tableRowExpandField;
export interface ChartLineSnapshot {
  yTicks: number[];
  maxScale: number;
  isZoomed: boolean;
  lines: ReturnType<typeof getChartLineState>['lines'];
  dots: ReturnType<typeof getChartLineState>['dots'];
  points: ReturnType<typeof getChartLineState>['points'];
  axisPoints: ReturnType<typeof getChartLineAxisPoints>;
}

const chartLineSnapshotField: ControllerSpec = {
  keys: [],
  resolve: ({ resolved }) => {
    const scale = resolveChartYScale(resolved.data, resolved.yTicks, resolved.maxValue, resolved.mutedSeries, resolved.zoomRange);
    const lineState = getChartLineState(
      resolved.data,
      resolved.strokeClass ?? 'kd:stroke-chart-series-1',
      resolved.fillClass ?? 'kd:fill-chart-series-1',
      scale.maxScale,
      resolved.formatTooltip,
      resolved.formatValue,
      resolved.seriesNames,
      resolved.seriesColors,
      resolved.hideZeroDataLabels,
      resolved.mutedSeries,
      resolved.zoomRange
    );
    const snapshot: ChartLineSnapshot = {
      yTicks: scale.yTicks,
      maxScale: scale.maxScale,
      isZoomed: isChartZoomed(resolved.zoomRange, (resolved.data || []).length),
      lines: lineState.lines,
      dots: lineState.dots,
      points: lineState.points,
      axisPoints: getChartLineAxisPoints(resolved.data, resolved.zoomRange),
    };
    resolved.snapshot = snapshot;
  },
  handlers: () => ({}),
};

export const chartLineController = /* @__PURE__ */ composeControllers(zoomField, chartLineSnapshotField);
export const chartBarController = zoomField;
export const chartWaterfallController = zoomField;

import { filterByCriteria, retainValidIds } from './core-collection.js';
import { buildVirtualOffsets, getVirtualWindow, isNearScrollBottom, type ScrollBottomMetrics, type VirtualWindowResult } from './core-virtual.js';

const NATURAL_COLLATOR =
  typeof Intl !== 'undefined' && typeof Intl.Collator === 'function'
    ? new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
    : null;

const UNSAFE_TABLE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function getTableCellValue<T>(row: T, keyPath: keyof T | string): unknown {
  if (row == null || !keyPath) return undefined;
  const k = String(keyPath);
  if (UNSAFE_TABLE_KEYS.has(k)) return undefined;
  const direct = Object.prototype.hasOwnProperty.call(row, k) ? (row as Record<string, unknown>)[k] : undefined;
  if (direct !== undefined || !k.includes('.')) return direct;
  const parts = k.split('.');
  let cur: unknown = row;
  for (const part of parts) {
    if (cur == null || typeof cur !== 'object' || UNSAFE_TABLE_KEYS.has(part)) return undefined;
    if (!Object.prototype.hasOwnProperty.call(cur, part)) return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

export type TableComparator<T> = (a: T, b: T) => number;

export function sortTableRows<T>(
  rows: T[],
  sortKey: keyof T | string,
  direction: 'asc' | 'desc' = 'asc',
  customComparator?: TableComparator<T>
): T[] {
  if (!sortKey || !Array.isArray(rows)) return rows ? [...rows] : [];
  const modifier = direction === 'desc' ? -1 : 1;

  if (typeof customComparator === 'function') {
    return [...rows].sort((a, b) => customComparator(a, b) * modifier);
  }

  return [...rows].sort((a, b) => {
    const valA = getTableCellValue(a, sortKey);
    const valB = getTableCellValue(b, sortKey);
    if (valA === valB) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;
    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * modifier;
    }
    const strA = String(valA);
    const strB = String(valB);
    const cmp = NATURAL_COLLATOR
      ? NATURAL_COLLATOR.compare(strA, strB)
      : strA.localeCompare(strB, undefined, { numeric: true });
    return cmp * modifier;
  });
}

export function paginateTableRows<T>(rows: T[], page = 1, pageSize = 10) {
  const totalItems = rows ? rows.length : 0;
  const safePageSize = pageSize > 0 ? pageSize : 10;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safePageSize;
  const data = rows ? rows.slice(start, start + safePageSize) : [];
  return {
    data,
    totalPages,
    totalItems,
    currentPage,
    hasNext: currentPage < totalPages,
    hasPrev: currentPage > 1,
  };
}

export function filterTableRows<T>(
  rows: T[],
  query: string,
  searchKeys?: Array<keyof T | string>,
  getSubRows?: (row: T) => T[] | undefined
): T[] {
  if (!query || !query.trim() || !Array.isArray(rows)) return rows ? [...rows] : [];
  const q = query.toLowerCase().trim();
  const rowMatches = (row: T): boolean => {
    const keys = searchKeys || (Object.keys(row as Record<string, unknown>) as Array<keyof T | string>);
    const directMatch = keys.some((k) => {
      const val = getTableCellValue(row, k);
      return val != null && String(val).toLowerCase().includes(q);
    });
    if (directMatch) return true;
    if (typeof getSubRows === 'function') {
      const children = getSubRows(row);
      if (Array.isArray(children) && children.some(rowMatches)) return true;
    }
    return false;
  };
  return rows.filter(rowMatches);
}

export function computeTableRowSpans<T>(
  rows: ReadonlyArray<T>,
  keys: ReadonlyArray<keyof T | string>
): Record<string, number[]> {
  const result: Record<string, number[]> = Object.create(null);
  const rowCount = Array.isArray(rows) ? rows.length : 0;
  if (!Array.isArray(keys) || keys.length === 0) return result;

  for (const rawKey of keys) {
    const k = String(rawKey);
    if (UNSAFE_TABLE_KEYS.has(k)) continue;
    result[k] = Array.from({ length: rowCount }, () => 1);
  }
  if (rowCount <= 1) return result;

  for (let colIdx = 0; colIdx < keys.length; colIdx++) {
    const key = String(keys[colIdx]!);
    const spans = result[key]!;
    let anchorIdx = 0;
    let anchorVal = getTableCellValue(rows[0]!, key);

    for (let rowIdx = 1; rowIdx < rowCount; rowIdx++) {
      const curVal = getTableCellValue(rows[rowIdx]!, key);
      let parentBroken = false;
      for (let p = 0; p < colIdx; p++) {
        const parentKey = String(keys[p]!);
        if (result[parentKey]![rowIdx] !== 0) {
          parentBroken = true;
          break;
        }
      }

      if (!parentBroken && curVal !== undefined && curVal !== null && curVal === anchorVal) {
        spans[anchorIdx]! += 1;
        spans[rowIdx] = 0;
      } else {
        anchorIdx = rowIdx;
        anchorVal = curVal;
        spans[rowIdx] = 1;
      }
    }
  }
  return result;
}

export interface SelectionState {
  checked: boolean;
  indeterminate: boolean;
  count: number;
}

export function getSelectionState(ids: string[], selected: string[] | ReadonlySet<string>): SelectionState {
  const picked = selected instanceof Set ? selected : new Set(selected || []);
  const visible = Array.from(new Set(ids || []));
  const count = visible.filter((id) => picked.has(id)).length;
  const checked = visible.length > 0 && count === visible.length;
  return { checked, indeterminate: count > 0 && !checked, count };
}

export function toggleSelection(selected: string[], ids: string[], checked: boolean): string[] {
  const next = new Set(selected || []);
  for (const id of ids || []) {
    if (checked) next.add(id);
    else next.delete(id);
  }
  return Array.from(next);
}

export type TableSortDirection = 'asc' | 'desc' | 'none';

export interface TableRowMeta {
  id: string;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
  parentId?: string;
}

export interface TableVirtualConfig {
  enabled?: boolean;
  itemHeight?: number;
  itemHeights?: ReadonlyArray<number> | ((index: number) => number);
  containerHeight?: number;
  overscan?: number;
}

export interface TableInfiniteConfig {
  enabled?: boolean;
  hasMore?: boolean;
  threshold?: number;
  onLoadMore?: () => void | Promise<void>;
}

export function handleTableContainerScroll(
  event: unknown,
  onScroll?: (event: unknown) => void,
  onReachEnd?: () => void,
  reachEndThreshold = 64
): void {
  onScroll?.(event);
  if (!onReachEnd) return;
  const ev = event as { currentTarget?: ScrollBottomMetrics; target?: ScrollBottomMetrics } | null | undefined;
  const el = ev?.currentTarget ?? ev?.target;
  if (isNearScrollBottom(el, reachEndThreshold)) {
    onReachEnd();
  }
}

export interface TableControllerOptions<T extends Record<string, any>> {
  rows?: T[];
  data?: T[];
  getRowId?: (row: T, index: number) => string;
  getSubRows?: (row: T) => T[] | undefined;
  searchKeys?: Array<keyof T>;
  initialQuery?: string;
  initialFilters?: Record<string, string>;
  filterFn?: (row: T) => boolean;
  initialSortKey?: keyof T | string;
  initialSortDirection?: TableSortDirection;
  comparators?: Record<string, TableComparator<T>>;
  initialPage?: number;
  initialPageSize?: number;
  initialSelectedIds?: string[];
  initialExpandedIds?: string[];
  defaultExpandAll?: boolean;
  rowSpanKeys?: Array<keyof T | string>;
  virtual?: TableVirtualConfig;
  infinite?: TableInfiniteConfig;
}

export function createTableController<T extends Record<string, any>>(options: TableControllerOptions<T>) {
  const initialList = options.rows ?? options.data;
  let sourceRows = Array.isArray(initialList) ? [...initialList] : [];
  let query = options.initialQuery ?? '';
  let filters: Record<string, string> = Object.assign(Object.create(null), options.initialFilters || {});
  let sortKey = options.initialSortKey ? String(options.initialSortKey) : '';
  let sortDirection: TableSortDirection = options.initialSortDirection ?? 'none';
  let page = options.initialPage ?? 1;
  let pageSize = options.initialPageSize ?? 10;
  let selectedSet = new Set<string>(Array.isArray(options.initialSelectedIds) ? options.initialSelectedIds : []);
  const resolveRowId = options.getRowId ?? ((row: T, idx: number) => (row.id !== undefined ? String(row.id) : String(idx)));

  const collectAllRowIds = (list: T[], prefix = ''): string[] => {
    const ids: string[] = [];
    list.forEach((row, idx) => {
      const id = resolveRowId(row, idx);
      ids.push(id);
      if (typeof options.getSubRows === 'function') {
        const subs = options.getSubRows(row);
        if (Array.isArray(subs) && subs.length > 0) {
          ids.push(...collectAllRowIds(subs, `${id}.`));
        }
      }
    });
    return ids;
  };

  const collectExpandableRowIds = (list: T[]): string[] => {
    if (typeof options.getSubRows !== 'function') return collectAllRowIds(list);
    const ids: string[] = [];
    const walk = (items: T[]) => {
      items.forEach((row, idx) => {
        const subs = options.getSubRows!(row);
        if (Array.isArray(subs) && subs.length > 0) {
          ids.push(resolveRowId(row, idx));
          walk(subs);
        }
      });
    };
    walk(list);
    return ids;
  };

  const initialExpanded = options.defaultExpandAll
    ? collectExpandableRowIds(sourceRows)
    : Array.isArray(options.initialExpandedIds)
      ? options.initialExpandedIds
      : [];
  let expandedSet = new Set<string>(initialExpanded);

  let scrollTop = 0;
  let containerHeight = options.virtual?.containerHeight ?? 400;
  let hasMore = options.infinite?.hasMore ?? false;
  let isLoadingMore = false;

  const listeners = new Set<() => void>();
  let rowsDirty = true;
  let dirty = true;
  let cachedRowPipeline: {
    allRows: T[];
    filteredRows: T[];
    sortedRows: T[];
    flattenedVisible: T[];
    visibleIds: string[];
    rowMeta: Record<string, TableRowMeta>;
    rowSpans: Record<string, number[]>;
    paged: ReturnType<typeof paginateTableRows<T>>;
    selectedIds: string[];
    expandedIds: string[];
    selectionState: ReturnType<typeof getSelectionState>;
    virtualOffsets?: number[];
    nonVirtualWindow?: VirtualWindowResult;
  } | null = null;
  let cachedSnapshot: ReturnType<typeof buildSnapshot> | null = null;

  const notify = (rowsChanged = true) => {
    if (rowsChanged) rowsDirty = true;
    dirty = true;
    for (const fn of listeners) fn();
  };

  const sortRecursive = (list: T[], key: string, dir: 'asc' | 'desc'): T[] => {
    const comp = options.comparators?.[key];
    const sorted = sortTableRows(list, key, dir, comp);
    if (typeof options.getSubRows !== 'function') return sorted;
    return sorted.map((row) => {
      const subs = options.getSubRows!(row);
      if (!Array.isArray(subs) || subs.length === 0) return row;
      const sortedSubs = sortRecursive(subs, key, dir);
      return Object.assign({}, row, { subRows: sortedSubs, children: sortedSubs });
    });
  };

  const buildRowPipeline = () => {
    const step1 = filterByCriteria(sourceRows, filters);
    const step2 = options.filterFn ? step1.filter(options.filterFn) : step1;
    const filteredRows = filterTableRows(step2, query, options.searchKeys, options.getSubRows);
    const sortedRows =
      sortKey && (sortDirection === 'asc' || sortDirection === 'desc')
        ? sortRecursive(filteredRows, sortKey, sortDirection)
        : filteredRows;

    const isVirtualOrInfinite = Boolean(options.virtual?.enabled || options.infinite?.enabled);
    const paged = isVirtualOrInfinite
      ? {
          data: sortedRows,
          totalPages: 1,
          totalItems: sortedRows.length,
          currentPage: 1,
          hasNext: false,
          hasPrev: false,
        }
      : paginateTableRows(sortedRows, page, pageSize);

    const rowMeta: Record<string, TableRowMeta> = Object.create(null);
    const flattenedVisible: T[] = [];
    const visibleIds: string[] = [];

    const flattenRows = (items: T[], depth: number, baseIdxOffset: number, parentId?: string) => {
      items.forEach((row, idx) => {
        const id = resolveRowId(row, baseIdxOffset + idx);
        const subs = typeof options.getSubRows === 'function' ? options.getSubRows(row) : undefined;
        const hasChildren = Array.isArray(subs) && subs.length > 0;
        const isExpanded = expandedSet.has(id);
        rowMeta[id] = { id, depth, hasChildren, isExpanded, ...(parentId !== undefined ? { parentId } : {}) };
        flattenedVisible.push(row);
        visibleIds.push(id);
        if (hasChildren && isExpanded) {
          flattenRows(subs!, depth + 1, 0, id);
        }
      });
    };

    flattenRows(paged.data, 0, (paged.currentPage - 1) * pageSize);

    const selectedIds = Array.from(selectedSet);
    const expandedIds = Array.from(expandedSet);
    const selectionState = getSelectionState(visibleIds, selectedSet);
    const rowSpans =
      Array.isArray(options.rowSpanKeys) && options.rowSpanKeys.length > 0
        ? computeTableRowSpans(flattenedVisible, options.rowSpanKeys)
        : {};

    const defaultItemHeight = options.virtual?.itemHeight ?? 48;
    const virtualOffsets =
      options.virtual?.enabled && options.virtual.itemHeights
        ? buildVirtualOffsets(flattenedVisible.length, defaultItemHeight, options.virtual.itemHeights)
        : undefined;

    const nonVirtualWindow: VirtualWindowResult | undefined = options.virtual?.enabled
      ? undefined
      : {
          startIndex: 0,
          endIndex: flattenedVisible.length,
          virtualItems: flattenedVisible.map((_, index) => ({
            index,
            start: index * defaultItemHeight,
            size: defaultItemHeight,
            end: (index + 1) * defaultItemHeight,
          })),
          paddingTop: 0,
          paddingBottom: 0,
          totalHeight: flattenedVisible.length * defaultItemHeight,
          clampedScrollTop: 0,
        };

    return {
      allRows: sourceRows,
      filteredRows,
      sortedRows,
      flattenedVisible,
      visibleIds,
      rowMeta,
      rowSpans,
      paged,
      selectedIds,
      expandedIds,
      selectionState,
      virtualOffsets,
      nonVirtualWindow,
    };
  };

  const buildSnapshot = () => {
    if (rowsDirty || !cachedRowPipeline) {
      cachedRowPipeline = buildRowPipeline();
      rowsDirty = false;
    }
    const pipe = cachedRowPipeline;

    const virtualWindow: VirtualWindowResult = options.virtual?.enabled
      ? getVirtualWindow({
          totalItems: pipe.flattenedVisible.length,
          itemHeight: options.virtual.itemHeight ?? 48,
          itemHeights: options.virtual.itemHeights,
          offsets: pipe.virtualOffsets,
          containerHeight,
          scrollTop,
          overscan: options.virtual.overscan ?? 3,
        })
      : pipe.nonVirtualWindow!;

    const virtualRows = options.virtual?.enabled
      ? pipe.flattenedVisible.slice(virtualWindow.startIndex, virtualWindow.endIndex)
      : pipe.flattenedVisible;

    return {
      rows: pipe.flattenedVisible,
      allRows: pipe.allRows,
      filteredRows: pipe.filteredRows,
      sortedRows: pipe.sortedRows,
      visibleRows: pipe.flattenedVisible,
      virtualRows,
      visibleIds: pipe.visibleIds,
      rowMeta: pipe.rowMeta,
      rowSpans: pipe.rowSpans,
      virtualWindow,
      scrollTop: virtualWindow.clampedScrollTop,
      containerHeight,
      hasMore,
      isLoadingMore,
      query,
      filters: { ...filters },
      sortKey,
      sortDirection,
      page: pipe.paged.currentPage,
      currentPage: pipe.paged.currentPage,
      pageSize,
      totalPages: pipe.paged.totalPages,
      totalItems: pipe.paged.totalItems,
      hasNext: pipe.paged.hasNext,
      hasPrev: pipe.paged.hasPrev,
      selectedIds: pipe.selectedIds,
      expandedIds: pipe.expandedIds,
      selectionState: pipe.selectionState,
      isEmpty: pipe.flattenedVisible.length === 0,
    };
  };

  const computeSnapshot = () => {
    if (!dirty && cachedSnapshot) return cachedSnapshot;
    cachedSnapshot = buildSnapshot();
    dirty = false;
    return cachedSnapshot;
  };

  const setQuery = (nextQuery: string) => {
    query = nextQuery ?? '';
    page = 1;
    scrollTop = 0;
    notify();
  };

  const setFilter = (key: keyof T | string, value: string) => {
    const k = String(key);
    if (UNSAFE_TABLE_KEYS.has(k)) return;
    if (!value || value === 'all') delete filters[k];
    else filters[k] = value;
    page = 1;
    scrollTop = 0;
    notify();
  };

  const clearFilters = () => {
    filters = Object.create(null);
    page = 1;
    scrollTop = 0;
    notify();
  };

  const toggleSort = (key: keyof T | string) => {
    const k = String(key);
    if (sortKey !== k) {
      sortKey = k;
      sortDirection = 'asc';
    } else if (sortDirection === 'asc') sortDirection = 'desc';
    else if (sortDirection === 'desc') {
      sortDirection = 'none';
      sortKey = '';
    } else sortDirection = 'asc';
    page = 1;
    scrollTop = 0;
    notify();
  };

  const setSort = (key: keyof T | string, direction: TableSortDirection) => {
    sortKey = direction === 'none' ? '' : String(key);
    sortDirection = direction;
    page = 1;
    scrollTop = 0;
    notify();
  };

  const setPage = (nextPage: number) => {
    page = Math.max(1, nextPage || 1);
    scrollTop = 0;
    notify();
  };

  const setPageSize = (nextSize: number) => {
    pageSize = Math.max(1, nextSize || 10);
    page = 1;
    scrollTop = 0;
    notify();
  };

  const toggleRow = (id: string, checked?: boolean) => {
    const nextChecked = checked !== undefined ? checked : !selectedSet.has(id);
    if (nextChecked) selectedSet.add(id);
    else selectedSet.delete(id);
    notify();
  };

  const toggleAllVisible = (checked: boolean) => {
    const snap = computeSnapshot();
    for (const id of snap.visibleIds) {
      if (checked) selectedSet.add(id);
      else selectedSet.delete(id);
    }
    notify();
  };

  const clearSelection = () => {
    if (selectedSet.size === 0) return;
    selectedSet.clear();
    notify();
  };

  const isExpanded = (id: string): boolean => expandedSet.has(id);

  const toggleExpand = (id: string, expanded?: boolean) => {
    const next = expanded !== undefined ? expanded : !expandedSet.has(id);
    if (next) expandedSet.add(id);
    else expandedSet.delete(id);
    notify();
  };

  const expandAll = (ids?: string[]) => {
    const targetIds = Array.isArray(ids) ? ids : collectExpandableRowIds(sourceRows);
    for (const id of targetIds) expandedSet.add(id);
    notify();
  };

  const collapseAll = () => {
    if (expandedSet.size === 0) return;
    expandedSet.clear();
    notify();
  };

  const setRows = (nextRows: T[]) => {
    sourceRows = Array.isArray(nextRows) ? [...nextRows] : [];
    const allValidIds = collectAllRowIds(sourceRows);
    selectedSet = new Set(retainValidIds(allValidIds, Array.from(selectedSet)));
    expandedSet = new Set(retainValidIds(allValidIds, Array.from(expandedSet)));
    notify();
  };

  const appendRows = (nextRows: T[], appendOpts?: { hasMore?: boolean; dedupe?: boolean }) => {
    if (!Array.isArray(nextRows) || nextRows.length === 0) {
      if (appendOpts?.hasMore !== undefined) hasMore = appendOpts.hasMore;
      isLoadingMore = false;
      notify();
      return;
    }
    const shouldDedupe = appendOpts?.dedupe !== false;
    if (shouldDedupe) {
      const existingIds = new Set(sourceRows.map((r, i) => resolveRowId(r, i)));
      const baseLen = sourceRows.length;
      nextRows.forEach((row, i) => {
        const id = resolveRowId(row, baseLen + i);
        if (!existingIds.has(id)) {
          existingIds.add(id);
          sourceRows.push(row);
        }
      });
    } else {
      sourceRows = [...sourceRows, ...nextRows];
    }
    if (appendOpts?.hasMore !== undefined) hasMore = appendOpts.hasMore;
    isLoadingMore = false;
    notify();
  };

  const setScrollTop = (nextScrollTop: number) => {
    const safe = Math.max(0, Number.isFinite(nextScrollTop) ? nextScrollTop : 0);
    if (safe === scrollTop) return;
    scrollTop = safe;
    notify(false);
  };

  const setContainerHeight = (nextHeight: number) => {
    const safe = Math.max(0, Number.isFinite(nextHeight) ? nextHeight : 0);
    if (safe === containerHeight) return;
    containerHeight = safe;
    notify(false);
  };

  const setHasMore = (nextHasMore: boolean) => {
    hasMore = Boolean(nextHasMore);
    notify(false);
  };

  const setLoadingMore = (loading: boolean) => {
    isLoadingMore = Boolean(loading);
    notify(false);
  };

  const triggerLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    isLoadingMore = true;
    notify(false);
    const res = options.infinite?.onLoadMore?.();
    if (res && typeof (res as Promise<void>).finally === 'function') {
      (res as Promise<void>).catch(() => {
        isLoadingMore = false;
        notify(false);
      });
    }
  };

  const getCellRowSpan = (rowIndex: number, key: keyof T | string): number => {
    const snap = computeSnapshot();
    const spans = snap.rowSpans[String(key)];
    if (!spans || rowIndex < 0 || rowIndex >= spans.length) return 1;
    return spans[rowIndex]!;
  };

  const reset = () => {
    query = options.initialQuery ?? '';
    filters = { ...options.initialFilters };
    sortKey = options.initialSortKey ? String(options.initialSortKey) : '';
    sortDirection = options.initialSortDirection ?? 'none';
    page = options.initialPage ?? 1;
    pageSize = options.initialPageSize ?? 10;
    selectedSet = new Set(Array.isArray(options.initialSelectedIds) ? options.initialSelectedIds : []);
    expandedSet = new Set(
      options.defaultExpandAll
        ? collectExpandableRowIds(sourceRows)
        : Array.isArray(options.initialExpandedIds)
          ? options.initialExpandedIds
          : []
    );
    scrollTop = 0;
    hasMore = options.infinite?.hasMore ?? false;
    isLoadingMore = false;
    notify();
  };

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getState: computeSnapshot,
    getSnapshot: computeSnapshot,
    dispose: () => {
      listeners.clear();
    },
    setRows,
    appendRows,
    setQuery,
    setFilter,
    clearFilters,
    toggleSort,
    setSort,
    setPage,
    setPageSize,
    toggleRow,
    toggleAllVisible,
    clearSelection,
    isExpanded,
    toggleExpand,
    expandAll,
    collapseAll,
    setScrollTop,
    setContainerHeight,
    setHasMore,
    setLoadingMore,
    triggerLoadMore,
    getCellRowSpan,
    reset,
    bindSearch: () => ({ value: query, onValueChange: (q: string) => setQuery(q) }),
    bindHeaderSort: (key: keyof T | string) => {
      const k = String(key);
      const dir: TableSortDirection = sortKey === k ? sortDirection : 'none';
      return { sortable: true, sortDirection: dir, onSort: () => toggleSort(k) };
    },
    bindHeaderCheckbox: () => {
      const snap = computeSnapshot();
      return {
        checked: snap.selectionState.checked,
        indeterminate: snap.selectionState.indeterminate,
        onCheckedChange: (checked: boolean) => toggleAllVisible(checked),
      };
    },
    bindRow: (id: string) => ({
      selected: selectedSet.has(id),
      expanded: expandedSet.has(id),
    }),
    bindRowCheckbox: (id: string) => ({
      checked: selectedSet.has(id),
      onCheckedChange: (checked: boolean) => toggleRow(id, checked),
    }),
    bindExpandTrigger: (id: string) => {
      const snap = computeSnapshot();
      const meta = snap.rowMeta[id];
      return {
        expanded: expandedSet.has(id),
        expandable: meta ? ( typeof options.getSubRows === 'function' ? meta.hasChildren : true ) : true,
        depth: meta?.depth ?? 0,
        onToggle: () => toggleExpand(id),
      };
    },
    bindExpandableRow: (id: string, colSpan = 5) => ({
      expanded: expandedSet.has(id),
      colSpan,
    }),
    bindPagination: () => {
      const snap = computeSnapshot();
      return {
        currentPage: snap.page,
        totalPages: snap.totalPages,
        onPageChange: (nextPage: number) => setPage(nextPage),
      };
    },
    bindVirtualScroll: () => ({
      stickyHeader: true,
      maxHeight: `${containerHeight}px`,
      onScroll: (event: unknown) => {
        const ev = (event ?? {}) as { currentTarget?: ScrollBottomMetrics; target?: ScrollBottomMetrics };
        const el = ev.currentTarget ?? ev.target;
        if (!el) return;
        setScrollTop(el.scrollTop);
        if (options.infinite?.enabled && isNearScrollBottom(el, options.infinite.threshold ?? 64)) {
          triggerLoadMore();
        }
      },
    }),
    bindInfiniteScroll: () => ({
      reachEndThreshold: options.infinite?.threshold ?? 64,
      onReachEnd: () => triggerLoadMore(),
      onScroll: (event: unknown) => {
        const ev = (event ?? {}) as { currentTarget?: ScrollBottomMetrics; target?: ScrollBottomMetrics };
        const el = ev.currentTarget ?? ev.target;
        if (el && isNearScrollBottom(el, options.infinite?.threshold ?? 64)) {
          triggerLoadMore();
        }
      },
    }),
  };
}

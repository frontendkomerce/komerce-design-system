import { getDropdownState } from './core-views.js';
import { composeControllers, isDomEventLike, openField, valueField, checkedField, type ControllerSpec } from './core-controller.js';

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

export const searchSelectField: ControllerSpec = {
  keys: ['searchQuery', 'searchValue'],
  resolve: ({ resolved }) => {
    resolved.snapshot = getDropdownState(resolved);
  },
  handlers: ({ raw, update }) => ({
    onOpenChange: (open: boolean) => {
      update({ open, ...(!open ? { searchQuery: '', searchValue: '' } : {}) });
      raw.onOpenChange?.(open);
      if (!open) raw.onBlur?.();
    },
    onSearchChange: (query: string) => { update({ searchQuery: query, searchValue: query }); raw.onSearchChange?.(query); },
    onSelect: (val: any) => {
      if (isDomEventLike(val)) { raw.onSelect?.(val); return; }
      update({ value: val, open: false, searchQuery: '', searchValue: '' });
      raw.onSelect?.(val);
      raw.onValueChange?.(val);
      raw.onOpenChange?.(false);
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
export const chartLineController = zoomField;
export const chartBarController = zoomField;
export const chartWaterfallController = zoomField;

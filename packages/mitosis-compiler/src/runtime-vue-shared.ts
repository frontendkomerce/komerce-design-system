import {
  createFormController,
  type FormControllerOptions,
  type FormFieldState,
} from './core-form.js';
import {
  createTableController,
  type TableControllerOptions,
} from './core-table.js';
import {
  createOverlayController,
  type OverlayControllerOptions,
  type OverlayDialogState,
  type OverlayToastEntry,
} from './core-overlay.js';

export type {
  FormControllerOptions,
  FormFieldState,
  TableControllerOptions,
  OverlayControllerOptions,
  OverlayDialogState,
  OverlayToastEntry,
};

export type SharedVueFormController<T extends Record<string, any> = Record<string, any>> =
  ReturnType<typeof createFormController<T>>;

export type SharedVueTableController<T extends Record<string, any> = Record<string, any>> =
  ReturnType<typeof createTableController<T>>;

export type SharedVueTableSnapshot<T extends Record<string, any> = Record<string, any>> =
  ReturnType<SharedVueTableController<T>['getState']>;

export type SharedVueOverlayController = ReturnType<typeof createOverlayController>;

const UNSAFE_VUE_FIELD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isSafeVueFieldKey(key: string): boolean {
  return typeof key === 'string' && !UNSAFE_VUE_FIELD_KEYS.has(key);
}

export function isSharedVueFormController<T extends Record<string, any>>(
  value: FormControllerOptions<T> | SharedVueFormController<T>
): value is SharedVueFormController<T> {
  return typeof (value as SharedVueFormController<T>)?.subscribe === 'function';
}

export function isSharedVueTableController<T extends Record<string, any>>(
  value: TableControllerOptions<T> | SharedVueTableController<T>
): value is SharedVueTableController<T> {
  return typeof (value as SharedVueTableController<T>)?.subscribe === 'function';
}

export function isSharedVueOverlayController(
  value: OverlayControllerOptions | SharedVueOverlayController | undefined
): value is SharedVueOverlayController {
  return typeof (value as SharedVueOverlayController)?.subscribeToast === 'function';
}

export function resolveVueFormController<T extends Record<string, any>>(
  optionsOrController: FormControllerOptions<T> | SharedVueFormController<T>
): { owned: boolean; controller: SharedVueFormController<T> } {
  const owned = !isSharedVueFormController(optionsOrController);
  const controller = owned
    ? createFormController(optionsOrController as FormControllerOptions<T>)
    : (optionsOrController as SharedVueFormController<T>);
  return { owned, controller };
}

export function resolveVueTableController<T extends Record<string, any>>(
  optionsOrController: TableControllerOptions<T> | SharedVueTableController<T>
): SharedVueTableController<T> {
  return isSharedVueTableController(optionsOrController)
    ? optionsOrController
    : createTableController(optionsOrController);
}

export function resolveVueOverlayController(
  optionsOrController: OverlayControllerOptions | SharedVueOverlayController = {}
): { owned: boolean; controller: SharedVueOverlayController } {
  const owned = !isSharedVueOverlayController(optionsOrController);
  const controller = owned
    ? createOverlayController(optionsOrController as OverlayControllerOptions)
    : (optionsOrController as SharedVueOverlayController);
  return { owned, controller };
}

export function bindVueFormControllerMethods<T extends Record<string, any>>(
  controller: SharedVueFormController<T>
) {
  return {
    controller,
    getValues: controller.getValues,
    getFieldState: controller.getFieldState,
    setValue: controller.setValue,
    handleBlur: controller.handleBlur,
    validateField: controller.validateField,
    setFieldError: controller.setFieldError,
    clearFieldErrors: controller.clearFieldErrors,
    bindField: controller.bindField,
    bindCheckboxField: controller.bindCheckboxField,
    bindRadioField: controller.bindRadioField,
    handleSubmit: controller.handleSubmit,
    reset: controller.reset,
    dispose: controller.dispose,
  };
}

export function bindVueFormFieldMethods<
  T extends Record<string, any>,
  K extends keyof T & string = keyof T & string
>(form: SharedVueFormController<T>, name: K) {
  return {
    name,
    bind: () => form.bindField(name),
    bindCheckbox: () => form.bindCheckboxField(name),
    bindRadio: (optionValue: T[K]) => form.bindRadioField(name, optionValue),
    setValue: (value: T[K], opts?: { shouldValidate?: boolean }) => form.setValue(name, value, opts),
    setError: (message: string) => form.setFieldError(name, message),
    onBlur: () => form.handleBlur(name),
    validate: (trigger?: 'change' | 'blur' | 'submit') => form.validateField(name, trigger),
  };
}

export function bindVueTableControllerMethods<T extends Record<string, any>>(
  controller: SharedVueTableController<T>
) {
  return {
    controller,
    bindSearch: controller.bindSearch,
    bindHeaderSort: controller.bindHeaderSort,
    bindHeaderCheckbox: controller.bindHeaderCheckbox,
    bindRow: controller.bindRow,
    bindRowCheckbox: controller.bindRowCheckbox,
    bindExpandTrigger: controller.bindExpandTrigger,
    bindExpandableRow: controller.bindExpandableRow,
    bindPagination: controller.bindPagination,
    bindVirtualScroll: controller.bindVirtualScroll,
    bindInfiniteScroll: controller.bindInfiniteScroll,
    setRows: controller.setRows,
    appendRows: controller.appendRows,
    setQuery: controller.setQuery,
    setFilter: controller.setFilter,
    clearFilters: controller.clearFilters,
    toggleSort: controller.toggleSort,
    setSort: controller.setSort,
    setPage: controller.setPage,
    setPageSize: controller.setPageSize,
    toggleRow: controller.toggleRow,
    toggleAllVisible: controller.toggleAllVisible,
    clearSelection: controller.clearSelection,
    isExpanded: controller.isExpanded,
    toggleExpand: controller.toggleExpand,
    expandAll: controller.expandAll,
    collapseAll: controller.collapseAll,
    setScrollTop: controller.setScrollTop,
    setContainerHeight: controller.setContainerHeight,
    setHasMore: controller.setHasMore,
    setLoadingMore: controller.setLoadingMore,
    triggerLoadMore: controller.triggerLoadMore,
    getCellRowSpan: controller.getCellRowSpan,
    reset: controller.reset,
  };
}

export function bindVueOverlayControllerMethods(controller: SharedVueOverlayController) {
  return {
    controller,
    notify: controller.notify,
    info: controller.info,
    success: controller.success,
    warning: controller.warning,
    error: controller.error,
    promise: controller.promise,
    dismissToast: controller.dismissToast,
    dismissAllToasts: controller.dismissAllToasts,
    pauseToast: controller.pauseToast,
    resumeToast: controller.resumeToast,
    triggerToastAction: controller.triggerToastAction,
    openDialog: controller.openDialog,
    closeDialog: controller.closeDialog,
    confirmDialog: controller.confirmDialog,
    confirm: controller.confirm,
    bindToast: controller.bindToast,
    bindDialog: controller.bindDialog,
    setToastPlacement: controller.setToastPlacement,
    getToastPlacement: controller.getToastPlacement,
  };
}

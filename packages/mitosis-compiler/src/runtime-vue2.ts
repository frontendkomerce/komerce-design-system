import {
  bindVueFormControllerMethods,
  bindVueFormFieldMethods,
  bindVueOverlayControllerMethods,
  bindVueTableControllerMethods,
  isSafeVueFieldKey,
  resolveVueFormController,
  resolveVueOverlayController,
  resolveVueTableController,
  type FormControllerOptions,
  type FormFieldState,
  type OverlayControllerOptions,
  type OverlayDialogState,
  type OverlayToastEntry,
  type SharedVueFormController,
  type SharedVueOverlayController,
  type SharedVueTableController,
  type SharedVueTableSnapshot,
  type TableControllerOptions,
} from './runtime-vue-shared.js';

export type Vue2FormController<T extends Record<string, any> = Record<string, any>> = SharedVueFormController<T>;
export type Vue2TableController<T extends Record<string, any> = Record<string, any>> = SharedVueTableController<T>;
export type Vue2TableSnapshot<T extends Record<string, any> = Record<string, any>> = SharedVueTableSnapshot<T>;
export type Vue2OverlayController = SharedVueOverlayController;
export type Vue2FormFields<T extends Record<string, any> = Record<string, any>> = {
  [K in keyof T]: FormFieldState<T[K]>;
};

export interface Vue2FormState<T extends Record<string, any> = Record<string, any>> {
  values: T;
  fields: Vue2FormFields<T>;
}

export type Vue2UseFormReturn<T extends Record<string, any> = Record<string, any>> = ReturnType<
  typeof bindVueFormControllerMethods<T>
> & {
  state: Vue2FormState<T>;
  values: T;
  fields: Vue2FormFields<T>;
  dispose: () => void;
};

export interface Vue2RuntimeBindings {
  observable: <T>(state: T) => T;
  onScopeDispose?: (fn: () => void) => void;
}

function createOnceDispose(run: () => void, onScopeDispose?: (fn: () => void) => void): () => void {
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    run();
  };
  onScopeDispose?.(dispose);
  return dispose;
}

function touchFormFieldState<T extends Record<string, any>, K extends keyof T & string>(
  values: T,
  fields: Vue2FormFields<T>,
  name: K
): void {
  if (!isSafeVueFieldKey(name)) return;
  void values[name];
  const field = Object.prototype.hasOwnProperty.call(fields, name) ? fields[name] : undefined;
  if (field) {
    void field.value;
    void field.error;
    void field.errorMessage;
    void field.validating;
  }
}

export function createVue2Runtime(bindings: Vue2RuntimeBindings) {
  const { observable, onScopeDispose } = bindings;
  const fieldCleanups = new WeakMap<object, Set<() => void>>();

  function useForm<T extends Record<string, any>>(
    optionsOrController: FormControllerOptions<T> | Vue2FormController<T>
  ): Vue2UseFormReturn<T> {
    const { owned, controller } = resolveVueFormController(optionsOrController);
    const rawInitialValues = controller.getValues();
    const initialValues = {} as T;
    const initialFields = {} as Vue2FormFields<T>;
    for (const key of Object.keys(rawInitialValues) as (keyof T & string)[]) {
      if (!isSafeVueFieldKey(key)) continue;
      initialValues[key] = rawInitialValues[key];
      initialFields[key] = { ...controller.getFieldState(key) };
    }
    const state = observable<Vue2FormState<T>>({ values: initialValues, fields: initialFields });
    const { values, fields } = state;

    const unsubscribe = controller.subscribe(() => {
      const nextValues = controller.getValues();
      for (const key of Object.keys(nextValues) as (keyof T & string)[]) {
        if (!isSafeVueFieldKey(key)) continue;
        values[key] = nextValues[key];
        const nextField = controller.getFieldState(key);
        if (Object.prototype.hasOwnProperty.call(fields, key) && fields[key]) Object.assign(fields[key], nextField);
        else fields[key] = observable({ ...nextField });
      }
    });

    const dispose = createOnceDispose(() => {
      unsubscribe();
      const attached = fieldCleanups.get(controller);
      if (attached) {
        attached.forEach((fn) => fn());
        attached.clear();
      }
      if (owned) controller.dispose();
    }, onScopeDispose);

    return {
      ...bindVueFormControllerMethods(controller),
      state,
      values,
      fields,
      bindField: (name) => (touchFormFieldState(values, fields, name), controller.bindField(name)),
      bindCheckboxField: (name) => (touchFormFieldState(values, fields, name), controller.bindCheckboxField(name)),
      bindRadioField: (name, opt) => (touchFormFieldState(values, fields, name), controller.bindRadioField(name, opt)),
      dispose,
    };
  }

  function useFormField<
    T extends Record<string, any>,
    K extends keyof T & string = keyof T & string
  >(formOrBinding: Vue2FormController<T> | { controller: Vue2FormController<T> }, name: K) {
    const form =
      'controller' in formOrBinding && formOrBinding.controller
        ? formOrBinding.controller
        : (formOrBinding as Vue2FormController<T>);
    const state = observable<FormFieldState<T[K]>>({ ...form.getFieldState(name) });
    const unsubscribe = form.subscribeField(name, (nextState) => {
      Object.assign(state, nextState);
    });
    let attached = fieldCleanups.get(form);
    if (!attached) {
      attached = new Set();
      fieldCleanups.set(form, attached);
    }
    attached.add(unsubscribe);

    const dispose = createOnceDispose(() => {
      unsubscribe();
      fieldCleanups.get(form)?.delete(unsubscribe);
    }, onScopeDispose);

    return {
      ...bindVueFormFieldMethods(form, name),
      state,
      get value(): T[K] { return state.value; },
      get errorMessage(): string { return state.errorMessage; },
      get error(): boolean { return state.error; },
      get validating(): boolean { return state.validating; },
      get touched(): boolean { return state.touched; },
      get dirty(): boolean { return state.dirty; },
      bind: () => (void state.value, void state.error, void state.errorMessage, void state.validating, form.bindField(name)),
      dispose,
    };
  }

  function useTable<T extends Record<string, any>>(
    optionsOrController: TableControllerOptions<T> | Vue2TableController<T>
  ) {
    const controller = resolveVueTableController(optionsOrController);
    const state = observable<Vue2TableSnapshot<T>>({ ...controller.getState() });
    const unsubscribe = controller.subscribe(() => {
      Object.assign(state, controller.getState());
    });
    const dispose = createOnceDispose(unsubscribe, onScopeDispose);
    return { ...bindVueTableControllerMethods(controller), state, dispose };
  }

  function useOverlay(optionsOrController: OverlayControllerOptions | Vue2OverlayController = {}) {
    const { owned, controller } = resolveVueOverlayController(optionsOrController);
    const state = observable({
      toast: { ...controller.getToastSnapshot() },
      queue: [...controller.getToastQueueSnapshot()],
      dialog: { ...controller.getDialogSnapshot() },
    });
    const unsubToast = controller.subscribeToast((next) => Object.assign(state.toast, next));
    const unsubQueue = controller.subscribeToastQueue((next) => state.queue.splice(0, state.queue.length, ...next));
    const unsubDialog = controller.subscribeDialog((next) => Object.assign(state.dialog, next));
    const dispose = createOnceDispose(() => {
      unsubToast();
      unsubQueue();
      unsubDialog();
      if (owned) controller.dispose();
    }, onScopeDispose);

    return {
      ...bindVueOverlayControllerMethods(controller),
      state,
      toast: state.toast,
      queue: state.queue,
      dialog: state.dialog,
      dispose,
    };
  }

  return { useForm, useFormField, useTable, useOverlay };
}

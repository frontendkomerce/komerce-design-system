import {
  bindVueFormControllerMethods,
  bindVueFormFieldMethods,
  bindVueOverlayControllerMethods,
  bindVueTableControllerMethods,
  isSafeVueFieldKey,
  resolveVueFormController,
  resolveVueOverlayController,
  resolveVueTableController,
  type FieldPath,
  type FieldValue,
  type FormControllerOptions,
  type FormFieldState,
  type FormStateSnapshot,
  type OverlayControllerOptions,
  type OverlayDialogState,
  type OverlayToastEntry,
  type SharedVueFormController,
  type SharedVueOverlayController,
  type SharedVueTableController,
  type SharedVueTableSnapshot,
  type TableControllerOptions,
} from './runtime-vue-shared.js';

export type Vue3FormController<T extends Record<string, any> = Record<string, any>> =
  SharedVueFormController<T>;

export type Vue3TableController<T extends Record<string, any> = Record<string, any>> =
  SharedVueTableController<T>;

export type Vue3TableSnapshot<T extends Record<string, any> = Record<string, any>> =
  SharedVueTableSnapshot<T>;

export type Vue3OverlayController = SharedVueOverlayController;

export interface Vue3ShallowRef<T> {
  value: T;
}

export interface Vue3RuntimeBindings {
  shallowRef: <T>(value: T) => Vue3ShallowRef<T>;
  onScopeDispose: (fn: () => void) => void;
}

export function createVue3Runtime(bindings: Vue3RuntimeBindings) {
  const { shallowRef, onScopeDispose } = bindings;

  function useForm<T extends Record<string, any>>(
    optionsOrController: FormControllerOptions<T> | Vue3FormController<T>
  ) {
    const { owned, controller } = resolveVueFormController(optionsOrController);
    const sanitizeValues = (raw: T): T => {
      const out = {} as T;
      for (const k of Object.keys(raw) as (keyof T & string)[]) {
        if (isSafeVueFieldKey(k)) out[k] = raw[k];
      }
      return out;
    };
    const values = shallowRef<T>(sanitizeValues(controller.getValues()));
    const formState = shallowRef<FormStateSnapshot>(controller.getFormState());
    const unsubscribe = controller.subscribe(() => {
      values.value = sanitizeValues(controller.getValues());
      formState.value = controller.getFormState();
    });

    onScopeDispose(() => {
      unsubscribe();
      if (owned) controller.dispose();
    });

    return {
      ...bindVueFormControllerMethods(controller),
      values,
      formState,
    };
  }

  function useFormField<
    T extends Record<string, any>,
    P extends FieldPath<T> = FieldPath<T>
  >(form: Vue3FormController<T>, name: P) {
    const state = shallowRef<FormFieldState<FieldValue<T, P>>>(form.getFieldState(name));
    const unsubscribe = form.subscribeField(name, (nextState) => {
      state.value = nextState;
    });

    onScopeDispose(() => {
      unsubscribe();
    });

    return {
      ...bindVueFormFieldMethods(form, name),
      state,
    };
  }

  function useTable<T extends Record<string, any>>(
    optionsOrController: TableControllerOptions<T> | Vue3TableController<T>
  ) {
    const controller = resolveVueTableController(optionsOrController);
    const state = shallowRef<Vue3TableSnapshot<T>>(controller.getState());
    const unsubscribe = controller.subscribe(() => {
      state.value = controller.getState();
    });

    onScopeDispose(() => {
      unsubscribe();
    });

    return {
      ...bindVueTableControllerMethods(controller),
      state,
    };
  }

  function useOverlay(
    optionsOrController: OverlayControllerOptions | Vue3OverlayController = {}
  ) {
    const { owned, controller } = resolveVueOverlayController(optionsOrController);
    const toast = shallowRef<OverlayToastEntry>(controller.getToastSnapshot());
    const queue = shallowRef<readonly OverlayToastEntry[]>(controller.getToastQueueSnapshot());
    const dialog = shallowRef<OverlayDialogState>(controller.getDialogSnapshot());

    const unsubToast = controller.subscribeToast((next) => {
      toast.value = next;
    });
    const unsubQueue = controller.subscribeToastQueue((next) => {
      queue.value = next;
    });
    const unsubDialog = controller.subscribeDialog((next) => {
      dialog.value = next;
    });

    onScopeDispose(() => {
      unsubToast();
      unsubQueue();
      unsubDialog();
      if (owned) controller.dispose();
    });

    return {
      ...bindVueOverlayControllerMethods(controller),
      toast,
      queue,
      dialog,
    };
  }

  return {
    useForm,
    useFormField,
    useTable,
    useOverlay,
  };
}

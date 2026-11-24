import { getFileState } from './core-views.js';
import { composeControllers, valueField, type ControllerSpec } from './core-controller.js';

const FILE_COMPANION_KEYS = ['fileName', 'files', 'imageSrc'] as const;

/** Single-file inputs: `fileName` mirrors the value; clearing it also clears the preview. */
export const singleFileField: ControllerSpec = {
  keys: ['fileName', 'files', 'imageSrc'],
  resolve: ({ raw, resolved, state }) => {
    if (raw.value !== undefined) {
      const prevRaw = state.__rawValue;
      state.__rawValue = raw.value;
      if ((prevRaw !== undefined && raw.value !== prevRaw) || (state.value !== undefined && raw.value !== state.value)) {
        delete state.value;
        for (const key of FILE_COMPANION_KEYS) {
          delete state[key];
          if (raw[key] === undefined) delete resolved[key];
        }
      }
    }
    if (!resolved.fileName && typeof resolved.value === 'string' && resolved.value !== '' && raw.fileName === undefined) resolved.fileName = resolved.value;
  },
  handlers: ({ raw, update }) => ({
    onFileNameChange: (name: string) => {
      update({ fileName: name, value: name, ...(name === '' ? { imageSrc: '' } : {}) });
      raw.onFileNameChange?.(name);
      raw.onValueChange?.(name);
    },
    onFilesChange: (files: any[]) => {
      update({ files, ...(files.length === 0 ? { fileName: '', value: '' } : {}) });
      raw.onFilesChange?.(files);
    },
    onRemove: (id?: string) => { update({ fileName: '', value: '', imageSrc: '' }); raw.onRemove?.(id); },
    onPreviewChange: (url: string) => { update({ imageSrc: url }); raw.onPreviewChange?.(url); },
  }),
};

/** Multi-file inputs: the file list is the value. */
export const multiFileField: ControllerSpec = {
  keys: ['files'],
  resolve: ({ raw, resolved, state }) => {
    if (raw.value !== undefined) {
      const prevRaw = state.__rawValue;
      state.__rawValue = raw.value;
      if ((prevRaw !== undefined && raw.value !== prevRaw) || (state.files !== undefined && Array.isArray(raw.value) && raw.value !== state.files)) {
        delete state.files;
        if (raw.files === undefined) resolved.files = Array.isArray(raw.value) ? raw.value : [];
      }
    }
  },
  handlers: ({ raw, update }) => ({
    onFilesChange: (files: any[]) => { update({ files }); raw.onFilesChange?.(files); raw.onValueChange?.(files); },
    onRemove: (id?: string) => { raw.onRemove?.(id); },
  }),
};

export const inputFileInputController = /* @__PURE__ */ composeControllers(valueField, singleFileField, {
  keys: [],
  resolve: ({ resolved }) => { resolved.snapshot = getFileState(resolved); },
  handlers: () => ({}),
});
export const inputFileDropZoneController = /* @__PURE__ */ composeControllers(valueField, singleFileField);
export const inputImageUploaderController = /* @__PURE__ */ composeControllers(valueField, singleFileField);
export const inputMultipleFileUploadController = /* @__PURE__ */ composeControllers(valueField, multiFileField);

export interface ExtractedFileResult {
  files: unknown[];
  firstFileName: string;
  previewUrl: string;
}

let lastPreviewUrl = '';

function sanitizeFileName(name: string): string {
  return name.replace(/[\x00-\x1f\x7f]/g, '').replace(/^.*[/\\]/, '').replace(/[/\\]/g, '');
}

function revokeLastPreviewUrl(): void {
  if (lastPreviewUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(lastPreviewUrl);
  }
  lastPreviewUrl = '';
}

export function extractFilesFromEvent(event: unknown): ExtractedFileResult {
  const ev = event as {
    target?: { files?: ArrayLike<{ name?: string; type?: string }> };
    dataTransfer?: { files?: ArrayLike<{ name?: string; type?: string }> };
  };
  const rawList = ev?.target?.files ?? ev?.dataTransfer?.files;
  const files = rawList ? Array.from(rawList) : [];
  const first = files[0] as { name?: string; type?: string } | undefined;
  const firstFileName = first?.name ? sanitizeFileName(first.name) : '';
  let previewUrl = '';
  if (
    first &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function' &&
    typeof Blob !== 'undefined' &&
    first instanceof Blob
  ) {
    revokeLastPreviewUrl();
    previewUrl = URL.createObjectURL(first);
    lastPreviewUrl = previewUrl;
  }
  return { files, firstFileName, previewUrl };
}

type FileCallback<T = void> = ([T] extends [void] ? () => void : (val: T) => void) | { emit?: (val?: T) => void };
function emitFileCallback<T>(cb: FileCallback<T> | undefined, val?: T): void {
  if (typeof cb === 'function') (cb as (v?: T) => void)(val);
  else if (cb && typeof cb.emit === 'function') cb.emit(val);
}

export function handleFileSelectEvent(
  event: unknown,
  onFileNameChange?: FileCallback<string>,
  onFilesChange?: FileCallback<unknown[]>,
  onPreviewChange?: FileCallback<string>,
  onValueChange?: FileCallback<string> | FileCallback<unknown[]>
): ExtractedFileResult {
  const ev = event as { preventDefault?: () => void };
  ev?.preventDefault?.();
  const res = extractFilesFromEvent(event);
  if (res.firstFileName) {
    emitFileCallback(onFileNameChange, res.firstFileName);
  }
  if (res.files.length > 0) {
    emitFileCallback(onFilesChange, res.files);
  }
  if (res.previewUrl) {
    emitFileCallback(onPreviewChange, res.previewUrl);
  }
  if (onValueChange) {
    if (onFileNameChange) {
      if (res.firstFileName) emitFileCallback(onValueChange as FileCallback<string>, res.firstFileName);
    } else if (res.files.length > 0) {
      emitFileCallback(onValueChange as FileCallback<unknown[]>, res.files);
    }
  }
  return res;
}

export function clearFileInputEvent(
  event: unknown,
  onFileNameChange?: FileCallback<string>,
  onFilesChange?: FileCallback<unknown[]>,
  onClear?: FileCallback<void>,
  onPreviewChange?: FileCallback<string>,
  onValueChange?: FileCallback<string>
): void {
  const ev = event as {
    preventDefault?: () => void;
    stopPropagation?: () => void;
    currentTarget?: {
      parentElement?: { querySelector?: (s: string) => { value?: string } | null };
    };
  };
  ev?.preventDefault?.();
  ev?.stopPropagation?.();
  const input = ev?.currentTarget?.parentElement?.querySelector?.('input[type="file"]');
  if (input) {
    input.value = '';
  }
  revokeLastPreviewUrl();
  emitFileCallback(onFileNameChange, '');
  emitFileCallback(onFilesChange, []);
  emitFileCallback(onPreviewChange, '');
  emitFileCallback(onValueChange, '');
  emitFileCallback(onClear);
}

export function handleFileDragEnter(
  event: unknown,
  onDragStateChange?: FileCallback<boolean>
): void {
  const ev = event as {
    preventDefault?: () => void;
    currentTarget?: {
      _dragDepth?: number;
      setAttribute?: (name: string, value: string) => void;
    };
  };
  ev?.preventDefault?.();
  const el = ev?.currentTarget;
  if (!el) return;
  el._dragDepth = (el._dragDepth || 0) + 1;
  if (el._dragDepth === 1) {
    el.setAttribute?.('data-dragging', 'true');
    emitFileCallback(onDragStateChange, true);
  }
}

export function handleFileDragOver(event: unknown): void {
  const ev = event as { preventDefault?: () => void };
  ev?.preventDefault?.();
}

export function handleFileDragLeave(
  event: unknown,
  onDragStateChange?: FileCallback<boolean>
): void {
  const ev = event as {
    preventDefault?: () => void;
    currentTarget?: {
      _dragDepth?: number;
      removeAttribute?: (name: string) => void;
    };
  };
  ev?.preventDefault?.();
  const el = ev?.currentTarget;
  if (!el) return;
  el._dragDepth = Math.max(0, (el._dragDepth || 0) - 1);
  if (el._dragDepth === 0) {
    el.removeAttribute?.('data-dragging');
    emitFileCallback(onDragStateChange, false);
  }
}

export function handleFileDropEvent(
  event: unknown,
  onFileNameChange?: FileCallback<string>,
  onFilesChange?: FileCallback<unknown[]>,
  onDragStateChange?: FileCallback<boolean>
): ExtractedFileResult {
  const ev = event as {
    preventDefault?: () => void;
    currentTarget?: {
      _dragDepth?: number;
      removeAttribute?: (name: string) => void;
    };
  };
  ev?.preventDefault?.();
  const el = ev?.currentTarget;
  if (el) {
    el._dragDepth = 0;
    el.removeAttribute?.('data-dragging');
    emitFileCallback(onDragStateChange, false);
  }
  return handleFileSelectEvent(event, onFileNameChange, onFilesChange);
}


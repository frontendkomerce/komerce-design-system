import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getFileState, handleFileSelectEvent, clearFileInputEvent, ICON_PATHS, bindControllerProps } from './utils';

export interface InputImageUploaderProps {
  id?: string; name?: string; label?: string; labelText?: string; primaryText?: string; supportingText?: string;
  chooseText?: string; replaceText?: string; removeText?: string; value?: string; fileName?: string;
  fileMetadata?: string; imageSrc?: string; icon?: any; state?: 'default' | 'focus' | 'filled' | 'error' | 'disabled';
  hint?: string | ((fileName: string) => string); hintErrorText?: string; error?: boolean; errorMessage?: string;
  validating?: boolean; accept?: string; disabled?: boolean; required?: boolean; showRequired?: boolean;
  showLabel?: boolean; showHint?: boolean; className?: string;
  onValueChange?: (value: string) => void; onFileNameChange?: (fileName: string) => void;
  onFilesChange?: (files: unknown[]) => void; onPreviewChange?: (url: string) => void;
  onRemove?: () => void; onBlur?: (event: unknown) => void;
}

export default function InputImageUploader(props: InputImageUploaderProps) {
  useDefaultProps({ label: 'Profile image', primaryText: 'Upload an image',
    supportingText: 'Square JPG or PNG, up to 5 MB', chooseText: 'Choose image', replaceText: 'Replace', removeText: 'Remove',
    value: '', fileName: '', fileMetadata: '', imageSrc: '', state: 'default', hint: 'For best results, use a 1:1 image.',
    error: false, errorMessage: '', validating: false, accept: 'image/png,image/jpeg', disabled: false, required: true,
    showRequired: true, showLabel: true, showHint: true, className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-3', props.className)}>
      <Show when={props.showLabel && (props.labelText || props.label)}>
        <label for={props.id} class="kd:flex kd:items-center kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">
          <span>{props.labelText || props.label}</span>
          <Show when={props.showRequired !== false && (props.required || props.showRequired)}>
            <span aria-hidden="true" class="kd:text-kd-destructive-foreground">*</span>
          </Show>
        </label>
      </Show>
      <div
        class={cn(
          'kd:flex kd:items-center kd:gap-4 kd:rounded-kd-lg kd:border kd:bg-background-default kd:p-3 kd:shadow-sm kd:transition-colors kd:motion-reduce:transition-none',
          (props.state === 'error' || getFileState(props).hasError)
            ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error'
            : 'kd:border-border-default',
          (props.disabled || props.state === 'disabled') && 'kd:pointer-events-none kd:cursor-not-allowed kd:opacity-50'
        )}
      >
        <span aria-hidden="true" class="kd:flex kd:h-24 kd:w-24 kd:shrink-0 kd:items-center kd:justify-center kd:overflow-hidden kd:rounded-kd-lg kd:bg-background-muted">
          <Show when={props.imageSrc !== ''}><img src={props.imageSrc} alt="" class="kd:h-full kd:w-full kd:object-cover" /></Show>
          <Show when={props.imageSrc === ''}>
            {props.icon}
            <Show when={!props.icon}>
              <svg class={cn('kd:h-6 kd:w-6', (props.disabled || props.state === 'disabled') ? 'kd:text-foreground-subtle' : 'kd:text-foreground-default')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d={ICON_PATHS.imageUpload || ICON_PATHS.image} stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </Show>
          </Show>
        </span>
        <span class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:gap-2.5">
          <span class="kd:truncate kd:text-base kd:font-normal kd:text-foreground-default">
            {Boolean(props.fileName || props.imageSrc || getFileState(props).hasFile) ? (props.fileName || getFileState(props).displayName) : props.primaryText}
          </span>
          <span class="kd:truncate kd:text-sm kd:font-normal kd:text-foreground-muted">
            {Boolean(props.fileName || props.imageSrc || getFileState(props).hasFile) ? (props.fileMetadata || props.supportingText) : props.supportingText}
          </span>
          <span class="kd:flex kd:items-center kd:gap-2">
            <label for={props.id} class={cn('kd:inline-flex kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:bg-secondary-default kd:px-2 kd:py-0.5 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground kd:hover:bg-secondary-hover kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary', (props.disabled || props.state === 'disabled') ? 'kd:pointer-events-none kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer')}>
              {Boolean(props.fileName || props.imageSrc || getFileState(props).hasFile) ? props.replaceText : props.chooseText}
              <input id={props.id} name={props.name} type="file" accept={props.accept} disabled={props.disabled || props.state === 'disabled'} required={props.required} aria-invalid={props.state === 'error' || getFileState(props).hasError} aria-describedby={(props.showHint || props.state === 'error' || getFileState(props).hasError) ? props.id + '-hint' : undefined} class="kd:sr-only" onChange={(event) => !(props.disabled || props.state === 'disabled') && handleFileSelectEvent(event, props.onFileNameChange, props.onFilesChange, props.onPreviewChange)} onBlur={(event) => !(props.disabled || props.state === 'disabled') && props.onBlur && props.onBlur(event)} />
            </label>
            <Show when={Boolean(props.fileName || props.imageSrc || getFileState(props).hasFile)}>
              <button type="button" disabled={props.disabled || props.state === 'disabled'} class={cn('kd:inline-flex kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:bg-destructive-background kd:px-2 kd:py-0.5 kd:text-sm kd:font-medium kd:text-kd-primary-foreground kd:hover:bg-destructive-hover kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-error', (props.disabled || props.state === 'disabled') && 'kd:pointer-events-none kd:cursor-not-allowed kd:opacity-50')} onClick={(event) => !(props.disabled || props.state === 'disabled') && clearFileInputEvent(event, props.onFileNameChange, props.onFilesChange, props.onRemove, props.onPreviewChange, props.onValueChange)}>{props.removeText}</button>
            </Show>
          </span>
        </span>
      </div>
      <Show when={props.showHint || props.state === 'error' || getFileState(props).hasError}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm kd:font-normal', (props.state === 'error' || getFileState(props).hasError) ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>
          {props.errorMessage && props.errorMessage !== '' ? props.errorMessage : (props.hintErrorText || getFileState(props).helpText || 'For best results, use a 1:1 image.')}
        </span>
      </Show>
    </div>
  );
}

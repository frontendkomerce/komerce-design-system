import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getFileState, handleFileSelectEvent, bindControllerProps } from './utils';

export interface InputMultipleFileUploadProps {
  children?: any;
  id?: string;
  name?: string;
  value?: string;
  label?: string;
  instruction?: string;
  browseText?: string;
  fileCount?: string | ((count: number) => string);
  hint?: string | ((fileName: string) => string);
  error?: boolean;
  errorMessage?: string;
  validating?: boolean;
  accept?: string;
  state?: 'default' | 'focus' | 'filled' | 'error' | 'disabled';
  disabled?: boolean;
  required?: boolean;
  showLabel?: boolean;
  showHint?: boolean;
  className?: string;
  onValueChange?: (files: unknown[]) => void;
  onFilesChange?: (files: unknown[]) => void;
  onBlur?: (event: unknown) => void;
}

export default function InputMultipleFileUpload(props: InputMultipleFileUploadProps) {
  useDefaultProps({ value: '', label: '', instruction: 'Choose one or more files',
    browseText: 'Browse', fileCount: '', hint: '', error: false, errorMessage: '', validating: false,
    accept: 'image/png,image/jpeg,application/pdf,application/zip', state: 'default',
    disabled: false, required: true, showLabel: true, showHint: true, className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <Show when={props.showLabel && props.label !== ''}>
        <div class="kd:flex kd:w-full kd:flex-row kd:items-start kd:justify-between kd:gap-3">
          <label for={props.id} class="kd:flex kd:flex-row kd:items-start kd:justify-start kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">
            <span>{props.label}</span>
            <Show when={props.required}>
              <span aria-hidden="true" class="kd:text-sm kd:font-medium kd:text-destructive-default">*</span>
            </Show>
          </label>
          <Show when={getFileState(props).resolvedFileCount !== ''}>
            <span class="kd:text-sm kd:font-normal kd:text-foreground-muted">{getFileState(props).resolvedFileCount}</span>
          </Show>
        </div>
      </Show>
      <label for={props.id} class={cn('kd:flex kd:h-[52px] kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-3 kd:rounded-kd-lg kd:border kd:bg-background-default kd:px-3 kd:shadow-sm kd:transition-colors kd:motion-reduce:transition-none', getFileState(props).hasError ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error' : props.state === 'focus' ? 'kd:border-primary-border-emphasis kd:ring-2 kd:ring-focus-ring-primary' : 'kd:border-border-default kd:focus-within:border-primary-border-emphasis kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary', props.disabled || props.state === 'disabled' ? 'kd:pointer-events-none kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer')}>
        <span class={cn('kd:flex-1 kd:truncate kd:text-base kd:font-normal', props.state === 'filled' ? 'kd:text-foreground-default' : 'kd:text-foreground-muted')}>{props.instruction}</span>
        <span class="kd:inline-flex kd:h-8 kd:shrink-0 kd:flex-row kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:bg-secondary-default kd:px-3 kd:py-1 kd:text-center kd:text-sm kd:font-medium kd:text-kd-secondary-foreground kd:hover:bg-secondary-hover">{props.browseText}</span>
        <input id={props.id} name={props.name} type="file" multiple accept={props.accept} disabled={props.disabled || props.state === 'disabled'} required={props.required} aria-invalid={getFileState(props).hasError} aria-describedby={(props.showHint || getFileState(props).hasError) && getFileState(props).helpText !== '' ? props.id + '-hint' : undefined} class="kd:sr-only" onChange={(event) => !(props.disabled || props.state === 'disabled') && handleFileSelectEvent(event, undefined, props.onFilesChange)} onBlur={(event) => !(props.disabled || props.state === 'disabled') && props.onBlur && props.onBlur(event)} />
      </label>
      <Show when={props.children}>
        <ul class="kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-2">{props.children}</ul>
      </Show>
      <Show when={(props.showHint || getFileState(props).hasError) && getFileState(props).helpText !== ''}>
        <div class="kd:flex kd:flex-col kd:items-start kd:justify-start">
          <span id={props.id + '-hint'} class={cn('kd:text-sm kd:font-normal', getFileState(props).hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{getFileState(props).helpText}</span>
        </div>
      </Show>
    </div>
  );
}

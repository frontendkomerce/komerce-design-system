import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, handleFileSelectEvent, clearFileInputEvent, ICON_PATHS, bindControllerProps, type FileSnapshot } from './utils';

export interface InputFileInputProps {
  id?: string; name?: string; label?: string; buttonText?: string; removeLabel?: string; placeholder?: string; value?: string; /** Initial value when uncontrolled. */ defaultValue?: string; fileName?: string;
  hint?: string | ((fileName: string) => string); error?: boolean; errorMessage?: string; validating?: boolean; accept?: string;
  disabled?: boolean; required?: boolean; showLabel?: boolean; showHint?: boolean; className?: string; /** @internal */ snapshot?: FileSnapshot;
  onValueChange?: (value: string) => void;
  onFileNameChange?: (fileName: string) => void;
  onFilesChange?: (files: unknown[]) => void;
  onRemove?: () => void;
  onBlur?: (event: unknown) => void;
}

export default function InputFileInput(props: InputFileInputProps) {
  useDefaultProps({ label: '', buttonText: 'Choose File', removeLabel: 'Remove file', placeholder: 'No file chosen', value: '', fileName: '',
    hint: '', error: false, errorMessage: '', validating: false, accept: 'image/png,image/jpeg,application/pdf',
    disabled: false, required: false, showLabel: true, showHint: true, className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-3', props.className)}>
      <Show when={props.showLabel && props.label !== ''}>
        <label for={props.id} class="kd:flex kd:items-center kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">
          {props.label}
          <Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show>
        </label>
      </Show>
      <div
        class={cn(
          'kd:flex kd:items-center kd:gap-3 kd:rounded-kd-lg kd:border kd:bg-background-default kd:px-3 kd:py-1 kd:shadow-xs kd:transition-colors kd:motion-reduce:transition-none',
          props.snapshot.hasError
            ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error'
            : 'kd:border-border-default kd:focus-within:border-primary-border-emphasis kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary',
          props.disabled && 'kd:cursor-not-allowed kd:opacity-50'
        )}
      >
        <label for={props.id} class={cn('kd:flex kd:min-w-0 kd:flex-1 kd:items-center kd:gap-3', props.disabled ? 'kd:cursor-not-allowed' : 'kd:cursor-pointer')}>
          <span class="kd:inline-flex kd:h-7 kd:shrink-0 kd:items-center kd:rounded-kd-sm kd:bg-secondary-default kd:px-3 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground">
            {props.buttonText}
          </span>
          <span class={cn('kd:truncate kd:py-1 kd:text-sm', props.snapshot.hasFile ? 'kd:text-foreground-default' : 'kd:text-foreground-subtle')}>
            {props.snapshot.displayName}
          </span>
          <input
            id={props.id} name={props.name} type="file" accept={props.accept} disabled={props.disabled} required={props.required}
            aria-invalid={props.snapshot.hasError} aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
            class="kd:sr-only" onChange={(event) => !props.disabled && handleFileSelectEvent(event, props.onFileNameChange, props.onFilesChange)}
            onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
          />
        </label>
        <Show when={props.snapshot.hasFile}>
          <button
            type="button" disabled={props.disabled} aria-label={props.removeLabel}
            class="kd:ml-auto kd:inline-flex kd:h-6 kd:w-6 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-full kd:text-foreground-default kd:hover:bg-background-muted kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:pointer-events-none"
            onClick={(event) => !props.disabled && clearFileInputEvent(event, props.onFileNameChange, props.onFilesChange, props.onRemove, undefined, props.onValueChange)}
          >
            <svg aria-hidden="true" class="kd:h-3.5 kd:w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={ICON_PATHS.close} stroke-linecap="round" /></svg>
          </button>
        </Show>
      </div>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm', props.snapshot.hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{props.snapshot.helpText}</span>
      </Show>
    </div>
  );
}

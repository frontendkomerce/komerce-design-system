import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, handleFileSelectEvent, clearFileInputEvent, ICON_PATHS, bindControllerProps, type FileSnapshot } from './utils';

export interface InputFileInputProps {
  id?: string; name?: string; label?: string; buttonText?: string; placeholder?: string; value?: string; fileName?: string;
  hint?: string | ((fileName: string) => string); error?: boolean; errorMessage?: string; validating?: boolean; accept?: string;
  disabled?: boolean; required?: boolean; showLabel?: boolean; showHint?: boolean; className?: string; /** @internal */ snapshot?: FileSnapshot;
  onValueChange?: (value: string) => void;
  onFileNameChange?: (fileName: string) => void;
  onFilesChange?: (files: unknown[]) => void;
  onRemove?: () => void;
  onBlur?: (event: unknown) => void;
}

export default function InputFileInput(props: InputFileInputProps) {
  useDefaultProps({ label: '', buttonText: 'Choose File', placeholder: 'No file chosen', value: '', fileName: '',
    hint: '', error: false, errorMessage: '', validating: false, accept: 'image/png,image/jpeg,application/pdf',
    disabled: false, required: false, showLabel: true, showHint: true, className: '',
  });

  return (
    <div class={cn('flex w-full flex-col gap-3', props.className)}>
      <Show when={props.showLabel && props.label !== ''}>
        <label for={props.id} class="flex items-center gap-1 text-sm font-medium text-foreground-default">
          {props.label}
          <Show when={props.required}><span aria-hidden="true" class="text-destructive-default">*</span></Show>
        </label>
      </Show>
      <div
        class={cn(
          'flex items-center gap-3 rounded-kd-lg border bg-background-default px-3 py-1 shadow-xs transition-colors motion-reduce:transition-none',
          props.snapshot.hasError
            ? 'border-destructive-border ring-2 ring-focus-ring-error'
            : 'border-border-default focus-within:border-primary-border-emphasis focus-within:ring-2 focus-within:ring-focus-ring-primary',
          props.disabled && 'cursor-not-allowed opacity-50'
        )}
      >
        <label for={props.id} class={cn('flex min-w-0 flex-1 items-center gap-3', props.disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
          <span class="inline-flex h-7 shrink-0 items-center rounded-kd-sm bg-secondary-default px-3 text-sm font-medium text-kd-secondary-foreground">
            {props.buttonText}
          </span>
          <span class={cn('truncate py-1 text-sm', props.snapshot.hasFile ? 'text-foreground-default' : 'text-foreground-subtle')}>
            {props.snapshot.displayName}
          </span>
          <input
            id={props.id} name={props.name} type="file" accept={props.accept} disabled={props.disabled} required={props.required}
            aria-invalid={props.snapshot.hasError} aria-describedby={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== '' ? props.id + '-hint' : undefined}
            class="sr-only" onChange={(event) => !props.disabled && handleFileSelectEvent(event, props.onFileNameChange, props.onFilesChange)}
            onBlur={(event) => !props.disabled && props.onBlur && props.onBlur(event)}
          />
        </label>
        <Show when={props.snapshot.hasFile}>
          <button
            type="button" disabled={props.disabled} aria-label="Remove file"
            class="ml-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-foreground-default hover:bg-background-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary disabled:pointer-events-none"
            onClick={(event) => !props.disabled && clearFileInputEvent(event, props.onFileNameChange, props.onFilesChange, props.onRemove, undefined, props.onValueChange)}
          >
            <svg aria-hidden="true" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={ICON_PATHS.close} stroke-linecap="round" /></svg>
          </button>
        </Show>
      </div>
      <Show when={(props.showHint || props.snapshot.hasError) && props.snapshot.helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('text-sm', props.snapshot.hasError ? 'text-kd-destructive-foreground' : 'text-foreground-muted')}>{props.snapshot.helpText}</span>
      </Show>
    </div>
  );
}

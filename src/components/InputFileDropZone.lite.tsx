import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getFileState, handleFileSelectEvent, clearFileInputEvent, handleFileDragEnter, handleFileDragOver, handleFileDragLeave, handleFileDropEvent, ICON_PATHS, bindControllerProps } from './utils';

export interface InputFileDropZoneProps {
  id?: string; name?: string; label?: string; primaryText?: string; supportingText?: string;
  browseText?: string; replaceText?: string; removeText?: string; value?: string; fileName?: string; fileMetadata?: string;
  hint?: string | ((fileName: string) => string); error?: boolean; errorMessage?: string; validating?: boolean; accept?: string;
  icon?: any; state?: 'default' | 'focus' | 'filled' | 'error' | 'disabled'; isDragging?: boolean;
  disabled?: boolean; required?: boolean; showLabel?: boolean; showHint?: boolean; className?: string;
  onValueChange?: (value: string) => void; onFileNameChange?: (fileName: string) => void;
  onFilesChange?: (files: unknown[]) => void; onDragStateChange?: (isDragging: boolean) => void;
  onRemove?: () => void; onBlur?: (event: unknown) => void;
}

export default function InputFileDropZone(props: InputFileDropZoneProps) {
  useDefaultProps({ label: '', primaryText: 'Drag and drop files here, or',
    supportingText: '', browseText: 'Browse', replaceText: 'Replace', removeText: 'Remove',
    value: '', fileName: '', fileMetadata: '', hint: '', error: false, errorMessage: '', validating: false,
    accept: '', state: 'default', isDragging: false, disabled: false, required: false, showLabel: true, showHint: true, className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-3', (props.disabled || props.state === 'disabled') && 'kd:cursor-not-allowed kd:opacity-50', props.className)}>
      <Show when={props.showLabel && props.label !== ''}>
        <label for={props.id} class="kd:flex kd:items-center kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">
          {props.label}
          <Show when={props.required}><span aria-hidden="true" class="kd:text-destructive-default">*</span></Show>
        </label>
      </Show>
      <label
        for={props.id}
        data-dragging={props.isDragging ? 'true' : undefined}
        class={cn(
          'kd:group kd:flex kd:flex-col kd:items-center kd:justify-center kd:gap-3 kd:rounded-kd-lg kd:border kd:border-dashed kd:bg-background-default kd:px-6 kd:py-6 kd:text-center kd:shadow-sm kd:transition-colors kd:motion-reduce:transition-none',
          'kd:data-[dragging=true]:border-primary-default kd:data-[dragging=true]:bg-primary-subtle kd:data-[dragging=true]:ring-2 kd:data-[dragging=true]:ring-focus-ring-primary',
          getFileState(props).hasError ? 'kd:border-destructive-border kd:ring-2 kd:ring-focus-ring-error' : props.state === 'focus' ? 'kd:border-primary-default kd:ring-2 kd:ring-focus-ring-primary' : 'kd:border-border-default kd:focus-within:border-primary-default kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary',
          props.disabled || props.state === 'disabled' ? 'kd:pointer-events-none kd:cursor-not-allowed' : 'kd:cursor-pointer'
        )}
        onDragEnter={(event) => !(props.disabled || props.state === 'disabled') && handleFileDragEnter(event, props.onDragStateChange)}
        onDragOver={(event) => !(props.disabled || props.state === 'disabled') && handleFileDragOver(event)}
        onDragLeave={(event) => !(props.disabled || props.state === 'disabled') && handleFileDragLeave(event, props.onDragStateChange)}
        onDrop={(event) => !(props.disabled || props.state === 'disabled') && handleFileDropEvent(event, props.onFileNameChange, props.onFilesChange, props.onDragStateChange)}
      >
        {props.icon}
        <Show when={!props.icon}>
          <svg aria-hidden="true" class="kd:h-6 kd:w-6 kd:shrink-0 kd:text-foreground-default kd:transition-colors kd:motion-reduce:transition-none kd:group-data-[dragging=true]:text-primary-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d={ICON_PATHS.upload} stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </Show>
        <Show when={!getFileState(props).hasFile && props.state !== 'filled'}>
          <span class="kd:inline-flex kd:flex-wrap kd:items-center kd:justify-center kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">
            <span>{props.primaryText}</span>
            <span class="kd:inline-flex kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:bg-secondary-default kd:px-2 kd:py-0.5 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground">{props.browseText}</span>
          </span>
          <Show when={props.supportingText !== ''}><span class="kd:text-sm kd:font-normal kd:text-foreground-muted">{props.supportingText}</span></Show>
        </Show>
        <Show when={getFileState(props).hasFile || props.state === 'filled'}>
          <span class="kd:inline-flex kd:items-center kd:gap-1 kd:text-sm kd:font-medium kd:text-foreground-default">{props.fileName}</span>
          <Show when={props.fileMetadata !== ''}><span class="kd:text-sm kd:font-normal kd:text-foreground-muted">{props.fileMetadata}</span></Show>
          <span class="kd:flex kd:flex-row kd:items-start kd:justify-start kd:gap-2">
            <span class="kd:inline-flex kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:bg-secondary-default kd:px-2 kd:py-0.5 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground">{props.replaceText}</span>
            <button type="button" disabled={props.disabled || props.state === 'disabled'} class="kd:inline-flex kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:bg-destructive-background kd:px-2 kd:py-0.5 kd:text-sm kd:font-medium kd:text-kd-primary-foreground kd:hover:bg-destructive-hover" onClick={(event) => !(props.disabled || props.state === 'disabled') && clearFileInputEvent(event, props.onFileNameChange, props.onFilesChange, props.onRemove)}>{props.removeText}</button>
          </span>
        </Show>
        <input id={props.id} name={props.name} type="file" accept={props.accept} disabled={props.disabled || props.state === 'disabled'} required={props.required} aria-invalid={getFileState(props).hasError} aria-describedby={(props.showHint || getFileState(props).hasError) && getFileState(props).helpText !== '' ? props.id + '-hint' : undefined} class="kd:sr-only" onChange={(event) => !(props.disabled || props.state === 'disabled') && handleFileSelectEvent(event, props.onFileNameChange, props.onFilesChange)} onBlur={(event) => !(props.disabled || props.state === 'disabled') && props.onBlur && props.onBlur(event)} />
      </label>
      <Show when={(props.showHint || getFileState(props).hasError) && getFileState(props).helpText !== ''}>
        <span id={props.id + '-hint'} class={cn('kd:text-sm', getFileState(props).hasError ? 'kd:text-kd-destructive-foreground' : 'kd:text-foreground-muted')}>{getFileState(props).helpText}</span>
      </Show>
    </div>
  );
}

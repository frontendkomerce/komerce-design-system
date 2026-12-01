import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface InputMultipleFileUploadItemProps {
  children?: any;
  statusText?: string;
  status?: 'uploading' | 'completed' | 'error';
  removeText?: string;
  disabled?: boolean;
  className?: string;
  onRemove?: () => void;
}

export default function InputMultipleFileUploadItem(props: InputMultipleFileUploadItemProps) {
  useDefaultProps({
    statusText: '',
    status: 'completed',
    removeText: 'Remove',
    disabled: false,
    className: '',
  });

  return (
    <li data-kd class={cn('kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:px-3 kd:py-3', props.className)}>
      <svg aria-hidden="true" class="kd:h-6 kd:w-6 kd:shrink-0 kd:text-foreground-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d={ICON_PATHS.file} stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <div class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:items-start kd:justify-start kd:gap-2">
        <div class="kd:flex kd:w-full kd:flex-row kd:items-start kd:justify-between kd:gap-2">
          <span class="kd:truncate kd:text-sm kd:font-medium kd:text-foreground-default">{props.children}</span>
          <Show when={props.statusText !== ''}>
            <span class={cn('kd:shrink-0 kd:text-xs kd:font-normal', props.status === 'error' ? 'kd:text-destructive-default' : 'kd:text-foreground-muted')}>
              {props.statusText}
            </span>
          </Show>
        </div>
      </div>
      <span class="kd:flex kd:h-6 kd:w-6 kd:shrink-0 kd:flex-row kd:items-center kd:justify-center">
        <Show when={props.status === 'completed'}>
          <svg aria-hidden="true" class="kd:h-6 kd:w-6 kd:text-success-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d={ICON_PATHS.check} stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </Show>
        <Show when={props.status === 'uploading'}>
          <svg aria-hidden="true" class="kd:h-6 kd:w-6 kd:animate-spin kd:motion-reduce:animate-none kd:text-primary-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12a9 9 0 1 1-6.219-8.56" stroke-linecap="round" />
          </svg>
        </Show>
        <Show when={props.status === 'error'}>
          <svg aria-hidden="true" class="kd:h-6 kd:w-6 kd:text-destructive-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d={ICON_PATHS.close} stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </Show>
      </span>
      <button
        type="button"
        disabled={props.disabled}
        class="kd:inline-flex kd:shrink-0 kd:flex-row kd:items-center kd:justify-center kd:gap-1.5 kd:rounded-kd-lg kd:px-2 kd:py-0.5 kd:text-center kd:text-sm kd:font-medium kd:text-foreground-muted kd:hover:bg-background-subtle kd:hover:text-foreground-default kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:pointer-events-none kd:disabled:opacity-50"
        onClick={() => !props.disabled && props.onRemove && props.onRemove()}
      >
        {props.removeText}
      </button>
    </li>
  );
}

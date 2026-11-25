import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, createDialogState, bindControllerProps } from './utils';

export interface AlertDialogProps {
  id?: string;
  open?: boolean;
  inline?: boolean;
  heading?: string;
  description?: string;
  showDescription?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  closeIcon?: any;
  cancelLabel?: string;
  confirmLabel?: string;
  destructive?: boolean;
  className?: string;
  children?: any;
  onOpenChange?: (open: boolean) => void;
  onCancel?: () => void;
  onConfirm?: () => void;
}

export default function AlertDialog(props: AlertDialogProps) {
  useDefaultProps({ open: false, inline: false, heading: '', description: '',
    showDescription: true, showCloseButton: true, closeLabel: 'Close', cancelLabel: 'Cancel', confirmLabel: 'Continue', destructive: false, className: '',
  });

  return (
    <Show when={props.open}>
      <div data-kd data-modal-layer class={props.inline ? 'kd:relative kd:flex kd:w-full kd:items-center kd:justify-center kd:p-4' : 'kd:fixed kd:inset-0 kd:z-50 kd:flex kd:items-center kd:justify-center kd:p-4'}>
        <Show when={!props.inline}>
          <div class="kd:absolute kd:inset-0 kd:bg-overlay-backdrop" aria-hidden="true" onClick={() => props.onCancel && props.onCancel()} />
        </Show>
        <div
          role="alertdialog" aria-modal="true" tabIndex={-1}
          aria-labelledby={createDialogState({ id: props.id || 'alert-dialog' }).titleId}
          aria-describedby={props.showDescription ? createDialogState({ id: props.id || 'alert-dialog' }).descriptionId : undefined}
          onKeyDown={(event) => event.key === 'Escape' && props.onCancel && props.onCancel()}
          class={cn('kd:relative kd:z-10 kd:flex kd:w-full kd:max-w-lg kd:flex-col kd:gap-4 kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-6 kd:shadow-lg', props.className)}
        >
          <div class="kd:flex kd:flex-col kd:gap-2">
            <div class="kd:flex kd:items-center kd:justify-between kd:gap-2.5">
              <h2 id={createDialogState({ id: props.id || 'alert-dialog' }).titleId} class="kd:flex-1 kd:text-xl kd:leading-6 kd:font-semibold kd:text-foreground-default">{props.heading}</h2>
              <Show when={props.showCloseButton}>
                <button type="button" aria-label={props.closeLabel} class="kd:inline-flex kd:h-6 kd:w-6 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-md kd:text-foreground-muted kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-background-muted kd:hover:text-foreground-default kd:active:scale-[0.95] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary" onClick={() => props.onCancel && props.onCancel()}>
                  {props.closeIcon}
                  <Show when={!props.closeIcon}>
                    <svg class="kd:h-3.5 kd:w-3.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3L3 11M3 3l8 8" /></svg>
                  </Show>
                </button>
              </Show>
            </div>
            <Show when={props.showDescription}>
              <p id={createDialogState({ id: props.id || 'alert-dialog' }).descriptionId} class="kd:text-sm kd:leading-5 kd:text-foreground-muted">{props.description}</p>
            </Show>
          </div>
          <Show when={props.children}>{props.children}</Show>
          <div class="kd:flex kd:items-center kd:justify-end kd:gap-2">
            <button type="button" class="kd:inline-flex kd:h-9 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-lg kd:bg-secondary-default kd:px-4 kd:py-2 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground kd:shadow-xs kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-secondary-hover kd:active:bg-background-interactive kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary" onClick={() => props.onCancel && props.onCancel()}>
              {props.cancelLabel}
            </button>
            <button
              type="button"
              class={cn(
                'kd:inline-flex kd:h-9 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-lg kd:px-4 kd:py-2 kd:text-sm kd:font-medium kd:text-kd-primary-foreground kd:shadow-xs kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
                props.destructive
                  ? 'kd:bg-destructive-background kd:hover:bg-destructive-hover kd:active:bg-destructive-pressed'
                  : 'kd:bg-primary-default kd:hover:bg-primary-hover kd:active:bg-primary-pressed'
              )}
              onClick={() => props.onConfirm && props.onConfirm()}
            >
              {props.confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </Show>
  );
}

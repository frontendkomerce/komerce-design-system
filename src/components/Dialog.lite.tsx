import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, createDialogState, getDialogSizeClass, markDialogSurfacePointerDown, handleDialogBackdropClick, handleDialogKeyDown, handleDialogSurfaceClick, bindControllerProps } from './utils';

export interface DialogProps {
  id?: string; open?: boolean; defaultOpen?: boolean; inline?: boolean;
  role?: 'dialog' | 'alertdialog'; size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  ariaLabel?: string; heading?: string; description?: string;
  showDescription?: boolean; showCloseButton?: boolean; showFooter?: boolean;
  closeLabel?: string; closeIcon?: any; cancelLabel?: string; confirmLabel?: string;
  destructive?: boolean; closeOnBackdropClick?: boolean; closeOnEscape?: boolean;
  preventClose?: boolean; lockScroll?: boolean; className?: string; backdropClassName?: string;
  children?: any;
  onOpenChange?: (open: boolean) => void; onClose?: () => void;
  onCancel?: () => void; onConfirm?: () => void;
  onInteractOutside?: (event: unknown) => void; onEscapeKeyDown?: (event: unknown) => void;
}

export default function Dialog(props: DialogProps) {
  useDefaultProps({
    open: false, inline: false, role: 'dialog', size: 'md', ariaLabel: '', heading: '', description: '',
    showDescription: true, showCloseButton: true, showFooter: false, closeLabel: 'Close',
    cancelLabel: 'Cancel', confirmLabel: 'Continue', destructive: false,
    closeOnBackdropClick: true, closeOnEscape: true, preventClose: false, lockScroll: true,
    className: '', backdropClassName: '',
  });

  return (
    <Show when={props.open}>
      <div data-kd data-modal-layer class={props.inline ? 'kd:relative kd:flex kd:w-full kd:items-center kd:justify-center kd:p-4' : 'kd:fixed kd:inset-0 kd:z-50 kd:flex kd:items-center kd:justify-center kd:p-4'}>
        <Show when={!props.inline}>
          <div class={cn('kd:absolute kd:inset-0 kd:bg-overlay-backdrop', props.backdropClassName)} aria-hidden="true" onClick={(event) => handleDialogBackdropClick(event, { preventClose: props.preventClose, closeOnBackdropClick: props.closeOnBackdropClick, onInteractOutside: props.onInteractOutside, onCancel: props.onCancel, onClose: props.onClose, onOpenChange: props.onOpenChange })} />
        </Show>
        <div
          data-modal-surface="" role={props.role} aria-modal="true" tabIndex={-1}
          aria-label={props.ariaLabel || undefined}
          aria-labelledby={!props.ariaLabel && props.heading ? createDialogState({ id: props.id || 'dialog' }).titleId : undefined}
          aria-describedby={props.showDescription && props.description ? createDialogState({ id: props.id || 'dialog' }).descriptionId : undefined}
          onMouseDown={(event) => markDialogSurfacePointerDown(event)}
          onClick={(event) => handleDialogSurfaceClick(event, { preventClose: props.preventClose, onCancel: props.onCancel, onClose: props.onClose, onOpenChange: props.onOpenChange })}
          onKeyDown={(event) => handleDialogKeyDown(event, { preventClose: props.preventClose, closeOnEscape: props.closeOnEscape, inline: props.inline, onEscapeKeyDown: props.onEscapeKeyDown, onCancel: props.onCancel, onClose: props.onClose, onOpenChange: props.onOpenChange })}
          class={cn('kd:relative kd:z-10 kd:flex kd:max-h-[calc(100vh-2rem)] kd:w-full kd:flex-col kd:gap-4 kd:overflow-y-auto kd:rounded-kd-xl kd:border kd:border-border-default kd:bg-background-default kd:p-6 kd:shadow-lg', getDialogSizeClass(props.size), props.className)}
        >
          <Show when={props.heading || (props.showDescription && props.description)}>
            <div class={cn('kd:flex kd:flex-col kd:gap-1.5', props.showCloseButton ? 'kd:pr-8' : '')}>
              <Show when={props.heading}>
                <h2 id={createDialogState({ id: props.id || 'dialog' }).titleId} data-dialog-title class="kd:text-xl kd:leading-6 kd:font-semibold kd:text-foreground-default">{props.heading}</h2>
              </Show>
              <Show when={props.showDescription && props.description}>
                <p id={createDialogState({ id: props.id || 'dialog' }).descriptionId} data-dialog-description class="kd:text-sm kd:leading-5 kd:text-foreground-muted">{props.description}</p>
              </Show>
            </div>
          </Show>
          {props.children}
          <Show when={props.showFooter}>
            <div class="kd:flex kd:items-center kd:justify-end kd:gap-2">
              <button type="button" data-dialog-cancel disabled={props.preventClose} class="kd:inline-flex kd:h-9 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-lg kd:bg-secondary-default kd:px-4 kd:py-2 kd:text-sm kd:font-medium kd:text-kd-secondary-foreground kd:shadow-xs kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-secondary-hover kd:active:bg-background-interactive kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:pointer-events-none kd:disabled:opacity-50" onClick={() => props.onCancel && props.onCancel()}>{props.cancelLabel}</button>
              <button type="button" class={cn('kd:inline-flex kd:h-9 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-lg kd:px-4 kd:py-2 kd:text-sm kd:font-medium kd:text-kd-primary-foreground kd:shadow-xs kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary', props.destructive ? 'kd:bg-destructive-background kd:hover:bg-destructive-hover kd:active:bg-destructive-pressed' : 'kd:bg-primary-default kd:hover:bg-primary-hover kd:active:bg-primary-pressed')} onClick={() => props.onConfirm && props.onConfirm()}>{props.confirmLabel}</button>
            </div>
          </Show>
          <Show when={props.showCloseButton}>
            <button type="button" aria-label={props.closeLabel} disabled={props.preventClose} class="kd:absolute kd:top-4 kd:right-4 kd:inline-flex kd:h-6 kd:w-6 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-kd-md kd:text-foreground-muted kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-background-muted kd:hover:text-foreground-default kd:active:scale-[0.95] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:pointer-events-none kd:disabled:opacity-50" onClick={() => props.onCancel && props.onCancel()}>
              {props.closeIcon}
              <Show when={!props.closeIcon}>
                <svg class="kd:h-3.5 kd:w-3.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3L3 11M3 3l8 8" /></svg>
              </Show>
            </button>
          </Show>
        </div>
      </div>
    </Show>
  );
}

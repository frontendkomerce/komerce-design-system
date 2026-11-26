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
      <div data-modal-layer class={props.inline ? 'relative flex w-full items-center justify-center p-4' : 'fixed inset-0 z-50 flex items-center justify-center p-4'}>
        <Show when={!props.inline}>
          <div class={cn('absolute inset-0 bg-overlay-backdrop', props.backdropClassName)} aria-hidden="true" onClick={(event) => handleDialogBackdropClick(event, { preventClose: props.preventClose, closeOnBackdropClick: props.closeOnBackdropClick, onInteractOutside: props.onInteractOutside, onCancel: props.onCancel, onClose: props.onClose, onOpenChange: props.onOpenChange })} />
        </Show>
        <div
          data-modal-surface="" role={props.role} aria-modal="true" tabIndex={-1}
          aria-label={props.ariaLabel || undefined}
          aria-labelledby={!props.ariaLabel && props.heading ? createDialogState({ id: props.id || 'dialog' }).titleId : undefined}
          aria-describedby={props.showDescription && props.description ? createDialogState({ id: props.id || 'dialog' }).descriptionId : undefined}
          onMouseDown={(event) => markDialogSurfacePointerDown(event)}
          onClick={(event) => handleDialogSurfaceClick(event, { preventClose: props.preventClose, onCancel: props.onCancel, onClose: props.onClose, onOpenChange: props.onOpenChange })}
          onKeyDown={(event) => handleDialogKeyDown(event, { preventClose: props.preventClose, closeOnEscape: props.closeOnEscape, inline: props.inline, onEscapeKeyDown: props.onEscapeKeyDown, onCancel: props.onCancel, onClose: props.onClose, onOpenChange: props.onOpenChange })}
          class={cn('relative z-10 flex max-h-[calc(100vh-2rem)] w-full flex-col gap-4 overflow-y-auto rounded-kd-xl border border-border-default bg-background-default p-6 shadow-lg', getDialogSizeClass(props.size), props.className)}
        >
          <Show when={props.heading || (props.showDescription && props.description)}>
            <div class={cn('flex flex-col gap-1.5', props.showCloseButton ? 'pr-8' : '')}>
              <Show when={props.heading}>
                <h2 id={createDialogState({ id: props.id || 'dialog' }).titleId} data-dialog-title class="text-xl leading-6 font-semibold text-foreground-default">{props.heading}</h2>
              </Show>
              <Show when={props.showDescription && props.description}>
                <p id={createDialogState({ id: props.id || 'dialog' }).descriptionId} data-dialog-description class="text-sm leading-5 text-foreground-muted">{props.description}</p>
              </Show>
            </div>
          </Show>
          {props.children}
          <Show when={props.showFooter}>
            <div class="flex items-center justify-end gap-2">
              <button type="button" data-dialog-cancel disabled={props.preventClose} class="inline-flex h-9 cursor-pointer items-center justify-center rounded-kd-lg bg-secondary-default px-4 py-2 text-sm font-medium text-kd-secondary-foreground shadow-xs select-none transition-all motion-reduce:transition-none duration-150 hover:bg-secondary-hover active:bg-background-interactive active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary disabled:pointer-events-none disabled:opacity-50" onClick={() => props.onCancel && props.onCancel()}>{props.cancelLabel}</button>
              <button type="button" class={cn('inline-flex h-9 cursor-pointer items-center justify-center rounded-kd-lg px-4 py-2 text-sm font-medium text-kd-primary-foreground shadow-xs select-none transition-all motion-reduce:transition-none duration-150 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary', props.destructive ? 'bg-destructive-background hover:bg-destructive-hover active:bg-destructive-pressed' : 'bg-primary-default hover:bg-primary-hover active:bg-primary-pressed')} onClick={() => props.onConfirm && props.onConfirm()}>{props.confirmLabel}</button>
            </div>
          </Show>
          <Show when={props.showCloseButton}>
            <button type="button" aria-label={props.closeLabel} disabled={props.preventClose} class="absolute top-4 right-4 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-kd-md text-foreground-muted select-none transition-all motion-reduce:transition-none duration-150 hover:bg-background-muted hover:text-foreground-default active:scale-[0.95] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary disabled:pointer-events-none disabled:opacity-50" onClick={() => props.onCancel && props.onCancel()}>
              {props.closeIcon}
              <Show when={!props.closeIcon}>
                <svg class="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3L3 11M3 3l8 8" /></svg>
              </Show>
            </button>
          </Show>
        </div>
      </div>
    </Show>
  );
}

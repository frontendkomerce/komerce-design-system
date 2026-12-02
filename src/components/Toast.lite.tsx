import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, getToastIconPath, ICON_PATHS, bindControllerProps, mergeDragStyle } from './utils';
import type { SwipeDirection } from './utils';

export interface ToastProps {
  children?: any; id?: string; open?: boolean; /** Initial open state when uncontrolled. */ defaultOpen?: boolean;
  type?: 'default' | 'success' | 'error' | 'warning' | 'info';
  placement?: 'inline' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  title?: string; description?: string; showDescription?: boolean;
  actionText?: string; showAction?: boolean; showClose?: boolean; closeLabel?: string; closeIcon?: any;
  timestamp?: string; showTimestamp?: boolean; duration?: number; pauseOnHover?: boolean;
  draggable?: boolean; swipeThreshold?: number; swipeDirections?: SwipeDirection[]; icon?: any;
  inlineStyle?: Record<string, string>; className?: string;
  onAction?: (event?: unknown) => void; onClose?: (direction?: SwipeDirection) => void; onOpenChange?: (open: boolean) => void; onDragStateChange?: (dragging: boolean) => void;
  /** @internal */ isDragging?: boolean;
  /** @internal */ dragX?: number;
  /** @internal */ dragY?: number;
  /** @internal */ dismissedDir?: SwipeDirection | null;
  /** @internal */ onToastEnter?: () => void;
  /** @internal */ onToastLeave?: () => void;
  /** @internal */ onDragStart?: (event: unknown) => void;
  /** @internal */ onDragMove?: (event: unknown) => void;
  /** @internal */ onDragEnd?: (event: unknown) => void;
  /** @internal */ onDragCancel?: (event: unknown) => void;
  /** @internal */ onDragLostCapture?: (event: unknown) => void;
}

export default function Toast(props: ToastProps) {
  useDefaultProps({ open: true, type: 'default', placement: 'inline', title: '', description: '', showDescription: false,
    actionText: 'Undo', showAction: false, showClose: false, closeLabel: 'Dismiss notification', timestamp: '',
    showTimestamp: true, duration: 0, pauseOnHover: true, draggable: true, swipeThreshold: 56, className: '',
  });

  return (
    <Show when={props.open}>
      <div data-kd
        id={props.id || undefined}
        data-toast-item=""
        tabIndex={0}
        style={mergeDragStyle(props.inlineStyle, Boolean(props.isDragging), props.dragX || 0, props.dragY || 0, props.placement, props.swipeThreshold, props.swipeDirections, props.dismissedDir)}
        role={props.type === 'error' || props.type === 'warning' ? 'alert' : 'status'} aria-live={props.type === 'error' || props.type === 'warning' ? 'assertive' : 'polite'}
        onMouseEnter={() => props.onToastEnter && props.onToastEnter()} onMouseLeave={() => props.onToastLeave && props.onToastLeave()}
        onPointerDown={(event) => props.onDragStart && props.onDragStart(event)} onPointerMove={(event) => props.onDragMove && props.onDragMove(event)}
        onPointerUp={(event) => props.onDragEnd && props.onDragEnd(event)} onPointerCancel={(event) => props.onDragCancel && props.onDragCancel(event)}
        onLostPointerCapture={(event) => props.onDragLostCapture && props.onDragLostCapture(event)}
        onKeyDown={(event) => event.key === 'Escape' && props.onClose && props.onClose()}
        class={cn(
          'kd:flex kd:w-full kd:max-w-md kd:items-center kd:gap-1.5 kd:bg-background-default kd:px-3 kd:py-2 kd:shadow-md kd:transition-[transform,opacity,box-shadow] kd:duration-200 kd:ease-out kd:motion-reduce:transition-none kd:hover:shadow-lg kd:active:shadow-sm kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary',
          props.draggable !== false && 'kd:touch-pan-y kd:select-none',
          props.draggable !== false && (props.isDragging ? 'kd:cursor-grabbing' : 'kd:cursor-grab'),
          props.showDescription ? 'kd:rounded-kd-xl' : 'kd:rounded-full',
          cva(props.placement, { inline: '', 'top-left': 'kd:fixed kd:top-4 kd:left-4 kd:z-50', 'top-center': 'kd:fixed kd:top-4 kd:left-1/2 kd:z-50 kd:-translate-x-1/2', 'top-right': 'kd:fixed kd:top-4 kd:right-4 kd:z-50', 'bottom-left': 'kd:fixed kd:bottom-4 kd:left-4 kd:z-50', 'bottom-center': 'kd:fixed kd:bottom-4 kd:left-1/2 kd:z-50 kd:-translate-x-1/2', 'bottom-right': 'kd:fixed kd:bottom-4 kd:right-4 kd:z-50' }, 'inline'),
          props.className
        )}
      >
        <span aria-hidden="true" class={cn('kd:flex kd:h-7 kd:w-7 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-full kd:p-1.5 kd:text-foreground-on-accent', cva(props.type, { success: 'kd:bg-success-default', error: 'kd:bg-destructive-default', warning: 'kd:bg-warning-default', info: 'kd:bg-info-default', default: 'kd:bg-foreground-subtle' }, 'default'))}>
          {props.icon}
          <Show when={!props.icon}><svg class="kd:h-4 kd:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={getToastIconPath(props.type)} stroke-linecap="round" stroke-linejoin="round" /></svg></Show>
        </span>
        <span class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:gap-0.5">
          <Show when={props.title !== ''}><span class={cn('kd:truncate kd:text-sm kd:font-semibold', cva(props.type, { success: 'kd:text-success-default', error: 'kd:text-destructive-default', warning: 'kd:text-warning-default', info: 'kd:text-info-default', default: 'kd:text-foreground-default' }, 'default'))}>{props.title}</span></Show>
          <span class={cn('kd:text-sm kd:font-semibold kd:empty:hidden', cva(props.type, { success: 'kd:text-success-default', error: 'kd:text-destructive-default', warning: 'kd:text-warning-default', info: 'kd:text-info-default', default: 'kd:text-foreground-default' }, 'default'))}>{props.children}</span>
          <Show when={props.showDescription}><span class="kd:text-xs kd:text-foreground-muted">{props.description}</span></Show>
        </span>
        <Show when={props.showTimestamp && props.timestamp !== ''}><span class="kd:shrink-0 kd:text-xs kd:text-foreground-muted">{props.timestamp}</span></Show>
        <Show when={props.showAction}><button type="button" class="kd:shrink-0 kd:cursor-pointer kd:rounded-kd-md kd:bg-secondary-default kd:px-2 kd:py-1 kd:text-xs kd:font-medium kd:text-kd-secondary-foreground kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-secondary-hover kd:active:bg-background-interactive kd:active:scale-[0.97] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary" onClick={() => props.onAction && props.onAction()}>{props.actionText}</button></Show>
        <Show when={props.showClose}>
          <button type="button" aria-label={props.closeLabel} class="kd:inline-flex kd:h-6 kd:w-6 kd:shrink-0 kd:cursor-pointer kd:items-center kd:justify-center kd:rounded-full kd:text-foreground-muted kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:hover:bg-background-muted kd:hover:text-foreground-default kd:active:bg-background-interactive kd:active:scale-[0.95] kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary" onClick={() => props.onClose && props.onClose()}>
            {props.closeIcon}
            <Show when={!props.closeIcon}><svg aria-hidden="true" class="kd:h-3.5 kd:w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d={ICON_PATHS.close} stroke-linecap="round" /></svg></Show>
          </button>
        </Show>
      </div>
    </Show>
  );
}

import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, createTooltipState, handleTooltipFocus, handleTooltipLeave, handleTooltipBlur, bindControllerProps, getTooltipPlacement, getTooltipPositionClasses, getTooltipDotClasses } from './utils';

export interface TooltipProps {
  text?: string;
  content?: unknown;
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  trigger?: 'hover' | 'click';
  focusable?: boolean;
  showDot?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  dismissed?: boolean;
  onDismissChange?: (dismissed: boolean) => void;
  anchor?: unknown;
  id?: string;
  contentClassName?: string;
  dotClassName?: string;
  className?: string;
  children?: any;
}

export default function Tooltip(props: TooltipProps) {
  useDefaultProps({ text: 'Label', position: 'top', align: 'center', trigger: 'hover', focusable: false, showDot: true, contentClassName: '', dotClassName: '', className: '' });

  return (
    <span
      data-floating-anchor
      tabIndex={props.focusable ? 0 : undefined}
      aria-describedby={props.focusable ? createTooltipState({ id: props.id }).id : undefined}
      onMouseEnter={(event) => handleTooltipFocus(event)}
      onFocus={(event) => handleTooltipFocus(event)}
      onMouseLeave={(event) => handleTooltipLeave(event, props.dismissed, props.onDismissChange)}
      onBlur={(event) => handleTooltipBlur(event, props.id, props.focusable, props.dismissed, props.onDismissChange)}
      onClick={() => props.trigger === 'click' && props.onOpenChange && props.onOpenChange(!props.open)}
      onKeyDown={(event) => event.key === 'Escape' && (props.trigger === 'click' ? props.onOpenChange && props.onOpenChange(false) : props.onDismissChange && props.onDismissChange(true))}
      class={cn('group relative inline-flex items-center justify-center rounded-kd-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary', props.trigger === 'click' && 'cursor-pointer', props.className)}
    >
      {props.children}
      <span
        role="tooltip"
        id={createTooltipState({ id: props.id }).id}
        data-floating={getTooltipPlacement(props.position, props.align)}
        data-floating-offset="6"
        data-floating-flip="any"
        style={{ transform: 'none' }}
        class={cn(
          'group/tip pointer-events-none absolute z-50 inline-flex items-center justify-center gap-0.5 transition-[opacity,visibility] motion-reduce:transition-none duration-150 w-max max-w-[220px] data-[reference-hidden=true]:invisible',
          'data-[side=top]:flex-col data-[side=bottom]:flex-col-reverse data-[side=left]:flex-row data-[side=right]:flex-row-reverse',
          props.open === true && !props.dismissed ? 'visible opacity-100' : 'invisible opacity-0',
          props.trigger !== 'click' && props.open === undefined && !props.dismissed ? 'group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100' : '',
          getTooltipPositionClasses(props.position, props.align)
        )}
      >
        <span
          class={cn(
            'inline-flex items-center justify-center rounded-kd-lg bg-primary-default px-3 py-2 font-body text-sm font-normal leading-5 text-kd-primary-foreground w-max max-w-[220px] break-words text-center shadow-md transition-transform motion-reduce:transition-none duration-150',
            props.open === true && !props.dismissed ? 'scale-100' : 'scale-95',
            props.trigger !== 'click' && props.open === undefined && !props.dismissed ? 'group-hover:scale-100 group-focus-within:scale-100' : '',
            props.contentClassName
          )}
        >
          <Show when={props.content}>{props.content}</Show>
          <Show when={!props.content}>{props.text}</Show>
        </span>
        <Show when={props.showDot !== false}>
          <span
            aria-hidden="true"
            class={cn('h-1.5 w-1.5 shrink-0 rounded-full bg-primary-default', getTooltipDotClasses(props.position, props.align), props.dotClassName || props.contentClassName)}
          />
        </Show>
      </span>
    </span>
  );
}

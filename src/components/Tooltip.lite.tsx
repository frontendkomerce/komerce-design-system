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
  /** Initial open state when uncontrolled. */ defaultOpen?: boolean;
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
    <span data-kd
      data-floating-anchor
      tabIndex={props.focusable ? 0 : undefined}
      aria-describedby={props.focusable ? createTooltipState({ id: props.id }).id : undefined}
      onMouseEnter={(event) => handleTooltipFocus(event)}
      onFocus={(event) => handleTooltipFocus(event)}
      onMouseLeave={(event) => handleTooltipLeave(event, props.dismissed, props.onDismissChange)}
      onBlur={(event) => handleTooltipBlur(event, props.id, props.focusable, props.dismissed, props.onDismissChange)}
      onClick={() => props.trigger === 'click' && props.onOpenChange && props.onOpenChange(!props.open)}
      onKeyDown={(event) => event.key === 'Escape' && (props.trigger === 'click' ? props.onOpenChange && props.onOpenChange(false) : props.onDismissChange && props.onDismissChange(true))}
      class={cn('kd:group kd:relative kd:inline-flex kd:items-center kd:justify-center kd:rounded-kd-sm kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary', props.trigger === 'click' && 'kd:cursor-pointer', props.className)}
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
          'kd:group/tip kd:pointer-events-none kd:absolute kd:z-50 kd:inline-flex kd:items-center kd:justify-center kd:gap-0.5 kd:transition-[opacity,visibility] kd:motion-reduce:transition-none kd:duration-150 kd:w-max kd:max-w-[220px] kd:data-[reference-hidden=true]:invisible',
          'kd:data-[side=top]:flex-col kd:data-[side=bottom]:flex-col-reverse kd:data-[side=left]:flex-row kd:data-[side=right]:flex-row-reverse',
          props.open === true && !props.dismissed ? 'kd:visible kd:opacity-100' : 'kd:invisible kd:opacity-0',
          props.trigger !== 'click' && props.open === undefined && !props.dismissed ? 'kd:group-hover:visible kd:group-hover:opacity-100 kd:group-focus-within:visible kd:group-focus-within:opacity-100' : '',
          getTooltipPositionClasses(props.position, props.align)
        )}
      >
        <span
          class={cn(
            'kd:inline-flex kd:items-center kd:justify-center kd:rounded-kd-lg kd:bg-primary-default kd:px-3 kd:py-2 kd:font-body kd:text-sm kd:font-normal kd:leading-5 kd:text-kd-primary-foreground kd:w-max kd:max-w-[220px] kd:break-words kd:text-center kd:shadow-md kd:transition-transform kd:motion-reduce:transition-none kd:duration-150',
            props.open === true && !props.dismissed ? 'kd:scale-100' : 'kd:scale-95',
            props.trigger !== 'click' && props.open === undefined && !props.dismissed ? 'kd:group-hover:scale-100 kd:group-focus-within:scale-100' : '',
            props.contentClassName
          )}
        >
          <Show when={props.content}>{props.content}</Show>
          <Show when={!props.content}>{props.text}</Show>
        </span>
        <Show when={props.showDot !== false}>
          <span
            aria-hidden="true"
            class={cn('kd:h-1.5 kd:w-1.5 kd:shrink-0 kd:rounded-full kd:bg-primary-default', getTooltipDotClasses(props.position, props.align), props.dotClassName || props.contentClassName)}
          />
        </Show>
      </span>
    </span>
  );
}

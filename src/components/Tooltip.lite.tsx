import { useDefaultProps } from '@builder.io/mitosis';
import { cn, createTooltipState, handleTooltipFocus, handleTooltipBlur, bindControllerProps, getTooltipPlacement, getTooltipPositionClasses, getTooltipDotClasses } from './utils';

export interface TooltipProps {
  text?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  trigger?: 'hover' | 'click';
  focusable?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  dismissed?: boolean;
  onDismissChange?: (dismissed: boolean) => void;
  id?: string;
  contentClassName?: string;
  dotClassName?: string;
  className?: string;
  children?: any;
}

export default function Tooltip(props: TooltipProps) {
  useDefaultProps({ text: 'Label', position: 'top', align: 'center', trigger: 'hover', focusable: false, contentClassName: '', dotClassName: '', className: '' });

  return (
    <span
      data-floating-anchor
      tabIndex={props.focusable ? 0 : undefined}
      aria-describedby={props.focusable ? createTooltipState({ id: props.id }).id : undefined}
      onMouseEnter={(event) => handleTooltipFocus(event)}
      onFocus={(event) => handleTooltipFocus(event)}
      onMouseLeave={() => props.dismissed && props.onDismissChange && props.onDismissChange(false)}
      onBlur={(event) => handleTooltipBlur(event) && props.dismissed && props.onDismissChange && props.onDismissChange(false)}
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
        style={{ transform: 'none' }}
        class={cn(
          'pointer-events-none absolute z-50 inline-flex items-center justify-center gap-0.5 transition-all motion-reduce:transition-none duration-150 w-max max-w-[220px]',
          'data-[side=top]:flex-col data-[side=bottom]:flex-col-reverse data-[side=left]:flex-row data-[side=right]:flex-row-reverse',
          props.open === true && !props.dismissed ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0',
          props.trigger !== 'click' && props.open === undefined && !props.dismissed ? 'group-hover:visible group-hover:scale-100 group-hover:opacity-100 group-focus-within:visible group-focus-within:scale-100 group-focus-within:opacity-100' : '',
          getTooltipPositionClasses(props.position, props.align)
        )}
      >
        <span class={cn('inline-flex items-center justify-center rounded-kd-lg bg-primary-default px-3 py-2 font-body text-sm font-normal leading-5 text-kd-primary-foreground w-max max-w-[220px] break-words text-center shadow-md', props.contentClassName)}>
          {props.text}
        </span>
        <span
          aria-hidden="true"
          class={cn('h-1.5 w-1.5 shrink-0 rounded-full bg-primary-default', getTooltipDotClasses(props.position, props.align), props.dotClassName || props.contentClassName)}
        />
      </span>
    </span>
  );
}

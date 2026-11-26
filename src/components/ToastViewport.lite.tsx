import { useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface ToastViewportProps {
  children?: any;
  id?: string;
  placement?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  inline?: boolean;
  expanded?: boolean;
  scrollable?: boolean;
  ariaLabel?: string;
  inlineStyle?: Record<string, string>;
  className?: string;
  onMouseEnter?: (event?: unknown) => void;
  onMouseLeave?: (event?: unknown) => void;
  onFocus?: (event?: unknown) => void;
  onBlur?: (event?: unknown) => void;
  onKeyDown?: (event?: unknown) => void;
}

export default function ToastViewport(props: ToastViewportProps) {
  useDefaultProps({
    placement: 'top-right', inline: false, expanded: false, scrollable: true, ariaLabel: 'Notifications', className: '',
  });

  return (
    <div data-kd
      id={props.id || undefined}
      role="region"
      aria-label={props.ariaLabel || 'Notifications'}
      aria-live="polite"
      data-placement={props.placement || 'top-right'}
      data-expanded={props.expanded ? 'true' : 'false'}
      style={props.inlineStyle}
      onMouseEnter={() => props.onMouseEnter && props.onMouseEnter()}
      onMouseLeave={() => props.onMouseLeave && props.onMouseLeave()}
      onFocus={(event) => props.onFocus && props.onFocus(event)}
      onBlur={(event) => props.onBlur && props.onBlur(event)}
      onKeyDown={(event) => props.onKeyDown && props.onKeyDown(event)}
      class={cn(
        'kd:flex kd:w-full kd:max-w-md kd:gap-2.5 kd:transition-all kd:motion-reduce:transition-none kd:duration-200 kd:ease-out',
        props.expanded
          ? 'kd:rounded-kd-2xl kd:bg-background-default/30 kd:p-2 kd:backdrop-blur-md kd:pointer-events-auto'
          : 'kd:bg-transparent kd:p-0 kd:pointer-events-none kd:[&>*]:pointer-events-auto',
        props.expanded && props.scrollable
          ? 'kd:max-h-[calc(100vh-2.5rem)] kd:overflow-y-auto kd:overflow-x-hidden kd:overscroll-contain'
          : 'kd:overflow-visible',
        props.inline ? 'kd:relative' : 'kd:fixed kd:z-50',
        !props.inline && cva(props.placement, {
          'top-left': 'kd:top-4 kd:left-4 kd:flex-col kd:items-start',
          'top-center': 'kd:top-4 kd:left-1/2 kd:-translate-x-1/2 kd:flex-col kd:items-center',
          'top-right': 'kd:top-4 kd:right-4 kd:flex-col kd:items-end',
          'bottom-left': 'kd:bottom-4 kd:left-4 kd:flex-col-reverse kd:items-start',
          'bottom-center': 'kd:bottom-4 kd:left-1/2 kd:-translate-x-1/2 kd:flex-col-reverse kd:items-center',
          'bottom-right': 'kd:bottom-4 kd:right-4 kd:flex-col-reverse kd:items-end',
        }, 'top-right'),
        props.inline && cva(props.placement, {
          'top-left': 'kd:flex-col kd:items-start',
          'top-center': 'kd:flex-col kd:items-center',
          'top-right': 'kd:flex-col kd:items-end',
          'bottom-left': 'kd:flex-col-reverse kd:items-start',
          'bottom-center': 'kd:flex-col-reverse kd:items-center',
          'bottom-right': 'kd:flex-col-reverse kd:items-end',
        }, 'top-right'),
        props.className
      )}
    >
      {props.children}
    </div>
  );
}

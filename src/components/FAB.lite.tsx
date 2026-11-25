import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS } from './utils';

export interface FABProps {
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'regular' | 'large' | 'extended';
  placement?: 'inline' | 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  disabled?: boolean;
  showIcon?: boolean;
  icon?: any;
  ariaLabel?: string;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function FAB(props: FABProps) {
  useDefaultProps({
    type: 'button', variant: 'primary', size: 'small', placement: 'inline',
    disabled: false, showIcon: true, ariaLabel: 'Action', className: '',
  });

  return (
    <button data-kd
      type={props.type || 'button'}
      aria-label={props.size === 'extended' ? undefined : props.ariaLabel || 'Action'}
      disabled={props.disabled}
      aria-disabled={props.disabled}
      class={cn(
        'kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center kd:rounded-full kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
        props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer kd:shadow-md kd:active:scale-[0.97]',
        cva(props.variant, {
          primary: cn('kd:bg-primary-default kd:text-kd-primary-foreground', !props.disabled && 'kd:hover:bg-primary-hover kd:active:bg-primary-pressed'),
          secondary: cn('kd:bg-secondary-default kd:text-kd-secondary-foreground', !props.disabled && 'kd:hover:bg-secondary-hover kd:active:bg-background-interactive'),
          outline: cn('kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default', !props.disabled && 'kd:hover:bg-background-muted kd:active:bg-background-interactive'),
        }, 'primary'),
        cva(props.size, { small: 'kd:h-10 kd:w-10', regular: 'kd:h-14 kd:w-14', large: 'kd:h-24 kd:w-24', extended: 'kd:h-10 kd:w-auto kd:gap-3 kd:px-4 kd:py-2' }, 'small'),
        cva(props.placement, { inline: '', 'top-left': 'kd:fixed kd:top-4 kd:left-4 kd:z-40', 'top-center': 'kd:fixed kd:top-4 kd:left-1/2 kd:z-40 kd:-translate-x-1/2', 'top-right': 'kd:fixed kd:top-4 kd:right-4 kd:z-40', 'bottom-left': 'kd:fixed kd:bottom-4 kd:left-4 kd:z-40', 'bottom-center': 'kd:fixed kd:bottom-4 kd:left-1/2 kd:z-40 kd:-translate-x-1/2', 'bottom-right': 'kd:fixed kd:bottom-4 kd:right-4 kd:z-40' }, 'inline'),
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      <Show when={props.showIcon !== false}>
        {props.icon}
        <Show when={!props.icon}>
          <svg aria-hidden="true" class={cn('kd:shrink-0', cva(props.size, { small: 'kd:h-4 kd:w-4', regular: 'kd:h-5 kd:w-5', large: 'kd:h-7 kd:w-7', extended: 'kd:h-5 kd:w-5' }, 'small'))} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d={ICON_PATHS.plus} stroke-linecap="round" />
          </svg>
        </Show>
      </Show>
      <Show when={props.size === 'extended'}>
        <span class="kd:truncate kd:text-sm kd:font-medium">{props.children}</span>
      </Show>
    </button>
  );
}

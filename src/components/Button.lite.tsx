import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS } from './utils';

export interface ButtonProps {
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
  size?: 'large' | 'regular' | 'small' | 'mini';
  roundness?: 'default' | 'round';
  disabled?: boolean;
  showLeftIcon?: boolean;
  showRightIcon?: boolean;
  leftIcon?: any;
  rightIcon?: any;
  ariaLabel?: string;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function Button(props: ButtonProps) {
  useDefaultProps({
    type: 'button', variant: 'primary', size: 'regular', roundness: 'default',
    disabled: false, showLeftIcon: false, showRightIcon: false,
    ariaLabel: '', className: '',
  });

  return (
    <button data-kd
      type={props.type || 'button'}
      disabled={props.disabled}
      aria-disabled={props.disabled}
      aria-label={props.ariaLabel || undefined}
      class={cn(
        'kd:inline-flex kd:items-center kd:justify-center kd:whitespace-nowrap kd:font-medium kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
        props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer kd:active:scale-[0.97]',
        cva(props.variant, {
          primary: cn('kd:bg-primary-default kd:text-kd-primary-foreground kd:shadow-xs', !props.disabled && 'kd:hover:bg-primary-hover kd:active:bg-primary-pressed'),
          secondary: cn('kd:bg-secondary-default kd:text-kd-secondary-foreground kd:shadow-xs kd:focus-visible:bg-secondary-hover', !props.disabled && 'kd:hover:bg-secondary-hover kd:active:bg-background-interactive'),
          outline: cn('kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default kd:shadow-xs kd:focus-visible:border-primary-border-emphasis', !props.disabled && 'kd:hover:bg-background-muted kd:active:bg-background-interactive'),
          ghost: cn('kd:bg-ghost-default kd:text-foreground-default', !props.disabled && 'kd:hover:bg-ghost-hover kd:active:bg-background-interactive'),
          destructive: cn('kd:bg-destructive-background kd:text-kd-primary-foreground kd:shadow-xs kd:focus-visible:ring-focus-ring-error', !props.disabled && 'kd:hover:bg-destructive-hover kd:active:bg-destructive-pressed'),
          link: cn('kd:bg-ghost-default kd:text-primary-muted kd:underline-offset-4', !props.disabled && 'kd:hover:underline kd:hover:text-primary-on-surface kd:active:text-primary-pressed'),
        }, 'primary'),
        cva(props.size, {
          large: 'kd:h-10 kd:px-6 kd:text-base kd:gap-2',
          regular: 'kd:h-9 kd:px-4 kd:text-sm kd:gap-2',
          small: 'kd:h-8 kd:px-3 kd:text-sm kd:gap-1.5',
          mini: 'kd:h-6 kd:px-2 kd:text-xs kd:gap-1.5',
        }, 'regular'),
        props.roundness === 'round' ? 'kd:rounded-full' : 'kd:rounded-kd-lg',
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.leftIcon}
      <Show when={props.showLeftIcon && !props.leftIcon}>
        <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d={ICON_PATHS.plus} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Show>
      {props.children}
      {props.rightIcon}
      <Show when={props.showRightIcon && !props.rightIcon}>
        <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d={ICON_PATHS.arrowRight} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Show>
    </button>
  );
}

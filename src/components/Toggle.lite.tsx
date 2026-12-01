import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, ICON_PATHS, bindControllerProps } from './utils';

export interface ToggleProps {
  pressed?: boolean;
  /** Initial pressed state when uncontrolled. */ defaultPressed?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
  showIcon?: boolean;
  icon?: any;
  className?: string;
  children?: any;
  ariaLabel?: string;
  onPressedChange?: (pressed: boolean) => void;
  onClick?: () => void;
}

export default function Toggle(props: ToggleProps) {
  useDefaultProps({
    pressed: false,
    disabled: false,
    size: 'medium',
    showText: false,
    showIcon: false,
    className: '',
    ariaLabel: '',
  });

  return (
    <button data-kd
      type="button"
      aria-pressed={props.pressed}
      aria-disabled={props.disabled}
      aria-label={props.ariaLabel || undefined}
      disabled={props.disabled}
      class={cn(
        'kd:inline-flex kd:flex-row kd:items-center kd:justify-center kd:rounded-kd-lg kd:font-medium kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
        props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer kd:active:scale-[0.97]',
        props.pressed
          ? 'kd:bg-background-muted kd:text-foreground-default kd:shadow-sm'
          : cn('kd:bg-transparent kd:text-foreground-default', !props.disabled && 'kd:hover:bg-background-muted kd:active:bg-background-interactive'),
        props.showText
          ? cva(props.size, { small: 'kd:min-w-5 kd:h-5 kd:px-2 kd:py-1 kd:gap-1.5 kd:text-xs', medium: 'kd:min-w-6 kd:h-6 kd:px-3 kd:py-1.5 kd:gap-2 kd:text-sm', large: 'kd:min-w-9 kd:h-9 kd:px-4 kd:py-2 kd:gap-2.5 kd:text-base' }, 'medium')
          : cva(props.size, { small: 'kd:min-w-5 kd:h-5 kd:px-1.5 kd:py-0.5 kd:gap-1 kd:text-xs', medium: 'kd:min-w-6 kd:h-6 kd:px-2 kd:py-1 kd:gap-1 kd:text-sm', large: 'kd:min-w-9 kd:h-9 kd:px-3 kd:py-1.5 kd:gap-1 kd:text-base' }, 'medium'),
        props.className
      )}
      onClick={() => !props.disabled && (props.onPressedChange ? props.onPressedChange(!props.pressed) : props.onClick && props.onClick())}
    >
      {props.icon}
      <Show when={props.showIcon && !props.icon}>
        <svg aria-hidden="true" class={cn('kd:shrink-0', cva(props.size, { small: 'kd:h-3 kd:w-3', medium: 'kd:h-4 kd:w-4', large: 'kd:h-5 kd:w-5' }, 'medium'))} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d={ICON_PATHS.plus} stroke-linecap="round" />
        </svg>
      </Show>
      <span class="kd:truncate kd:font-medium kd:empty:hidden">{props.children}</span>
    </button>
  );
}

import { Show, useDefaultProps } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface SpinnerProps {
  size?: '12' | '16' | '24' | '32';
  variant?: 'primary' | 'current' | 'foreground' | 'muted' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info';
  color?: string;
  track?: boolean;
  strokeWidth?: number;
  ariaLabel?: string;
  className?: string;
  spinnerClassName?: string;
  children?: any;
}

export default function Spinner(props: SpinnerProps) {
  useDefaultProps({
    size: '24',
    variant: 'primary',
    color: '',
    track: false,
    strokeWidth: 2,
    ariaLabel: 'Loading',
    className: '',
    spinnerClassName: '',
  });

  return (
    <span data-kd
      role="status"
      aria-live="polite"
      aria-label={props.ariaLabel || undefined}
      style={props.color ? { color: props.color } : undefined}
      class={cn(
        'kd:inline-flex kd:flex-row kd:items-center kd:justify-center kd:gap-2',
        cva(props.variant, {
          primary: 'kd:text-primary-default',
          current: 'kd:text-current',
          foreground: 'kd:text-foreground-default',
          muted: 'kd:text-foreground-muted',
          secondary: 'kd:text-kd-secondary-foreground',
          destructive: 'kd:text-kd-destructive-foreground',
          success: 'kd:text-success-foreground',
          warning: 'kd:text-warning-foreground',
          info: 'kd:text-info-foreground',
        }, 'primary'),
        props.className
      )}
    >
      <svg
        aria-hidden="true"
        class={cn(
          'kd:animate-spin kd:shrink-0',
          cva(props.size, { '12': 'kd:h-3 kd:w-3', '16': 'kd:h-4 kd:w-4', '24': 'kd:h-6 kd:w-6', '32': 'kd:h-8 kd:w-8' }, '24'),
          props.spinnerClassName
        )}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width={props.strokeWidth}
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <Show when={props.track}>
          <circle cx="12" cy="12" r="9" class="kd:opacity-20" />
        </Show>
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <Show when={props.children}>
        <span class="kd:text-sm kd:font-medium">{props.children}</span>
      </Show>
      <span class="kd:sr-only">{props.ariaLabel}</span>
    </span>
  );
}

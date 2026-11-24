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
    <span
      role="status"
      aria-live="polite"
      aria-label={props.ariaLabel || undefined}
      style={props.color ? { color: props.color } : undefined}
      class={cn(
        'inline-flex flex-row items-center justify-center gap-2',
        cva(props.variant, {
          primary: 'text-primary-default',
          current: 'text-current',
          foreground: 'text-foreground-default',
          muted: 'text-foreground-muted',
          secondary: 'text-kd-secondary-foreground',
          destructive: 'text-kd-destructive-foreground',
          success: 'text-success-foreground',
          warning: 'text-warning-foreground',
          info: 'text-info-foreground',
        }, 'primary'),
        props.className
      )}
    >
      <svg
        aria-hidden="true"
        class={cn(
          'animate-spin shrink-0',
          cva(props.size, { '12': 'h-3 w-3', '16': 'h-4 w-4', '24': 'h-6 w-6', '32': 'h-8 w-8' }, '24'),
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
          <circle cx="12" cy="12" r="9" class="opacity-20" />
        </Show>
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <Show when={props.children}>
        <span class="text-sm font-medium">{props.children}</span>
      </Show>
      <span class="sr-only">{props.ariaLabel}</span>
    </span>
  );
}

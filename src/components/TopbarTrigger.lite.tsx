import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn } from './utils';

export interface TopbarTriggerProps {
  ariaLabel?: string;
  /** Controlled aria-expanded state for the target sidebar. */ ariaExpanded?: boolean;
  /** ID of the sidebar element controlled by this trigger. */ ariaControls?: string;
  disabled?: boolean;
  icon?: any;
  className?: string;
  onClick?: () => void;
}

export default function TopbarTrigger(props: TopbarTriggerProps) {
  useDefaultProps({
    ariaLabel: 'Toggle sidebar',
    disabled: false,
    className: '',
  });

  return (
    <button data-kd
      type="button"
      disabled={props.disabled}
      aria-disabled={props.disabled || undefined}
      aria-label={props.ariaLabel}
      aria-expanded={props.ariaExpanded}
      aria-controls={props.ariaControls || undefined}
      class={cn(
        'kd:inline-flex kd:h-8 kd:w-8 kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-md kd:px-2 kd:text-foreground-default kd:select-none kd:transition-all kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
        props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer kd:hover:bg-background-muted kd:active:bg-background-interactive kd:active:scale-[0.97]',
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.icon}
      <Show when={!props.icon}>
        <svg aria-hidden="true" class="kd:h-4 kd:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M9 4v16" stroke-linecap="round" />
        </svg>
      </Show>
    </button>
  );
}

import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface MainMenuProps {
  active?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  showLeadingIcon?: boolean;
  showTrailingIcon?: boolean;
  leadingIcon?: any;
  trailingIcon?: any;
  showBadge?: boolean;
  badgeLabel?: string;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function MainMenu(props: MainMenuProps) {
  useDefaultProps({
    active: false, disabled: false, showLabel: true, showLeadingIcon: true,
    showTrailingIcon: true, showBadge: false, badgeLabel: '', className: '',
  });

  return (
    <button data-kd
      type="button"
      disabled={props.disabled}
      aria-disabled={props.disabled}
      aria-current={props.active ? 'page' : undefined}
      class={cn(
        'kd:flex kd:w-full kd:items-center kd:justify-center kd:gap-2 kd:rounded-kd-lg kd:px-2 kd:py-3 kd:text-sm kd:font-normal kd:select-none kd:transition-colors kd:motion-reduce:transition-none kd:duration-150 kd:[&>svg]:text-current kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
        props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer',
        props.active
          ? 'kd:bg-primary-default kd:text-kd-primary-foreground'
          : cn('kd:text-foreground-default', !props.disabled && 'kd:hover:bg-background-interactive kd:active:bg-background-muted'),
        props.className
      )}
      onClick={() => !props.disabled && props.onClick && props.onClick()}
    >
      {props.leadingIcon}
      <Show when={props.showLeadingIcon && !props.leadingIcon}>
        <span class={cn('kd:flex kd:shrink-0 kd:items-center', props.active ? 'kd:text-foreground-inverse' : 'kd:text-foreground-default')}>
          <svg aria-hidden="true" class="kd:h-4 kd:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        </span>
      </Show>
      <Show when={props.showLabel}>
        <span class={cn('kd:flex-1 kd:truncate kd:text-left', props.active ? 'kd:text-kd-primary-foreground' : 'kd:text-foreground-default')}>{props.children}</span>
      </Show>
      <Show when={props.showBadge}>
        <span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:rounded-kd-xl kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:leading-none', props.active ? 'kd:bg-kd-primary-foreground kd:text-foreground-default' : 'kd:bg-primary-default kd:text-foreground-inverse')}>
          {props.badgeLabel}
        </span>
      </Show>
      {props.trailingIcon}
      <Show when={props.showTrailingIcon && !props.trailingIcon}>
        <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0', props.active ? 'kd:text-foreground-inverse' : 'kd:text-foreground-default')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Show>
    </button>
  );
}

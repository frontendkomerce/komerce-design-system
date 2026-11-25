import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface MenuItemProps {
  label?: string;
  active?: boolean;
  expanded?: boolean;
  hasSubmenu?: boolean;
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

export default function MenuItem(props: MenuItemProps) {
  useDefaultProps({
    label: 'Menu Item', active: false, expanded: false, hasSubmenu: false, disabled: false, showLabel: true, showLeadingIcon: true,
    showTrailingIcon: true, showBadge: false, badgeLabel: '', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:gap-1', props.className)}>
      <button
        type="button"
        disabled={props.disabled}
        aria-disabled={props.disabled}
        aria-current={props.active ? 'page' : undefined}
        aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
        class={cn(
          'kd:flex kd:w-full kd:items-center kd:gap-2 kd:rounded-kd-lg kd:px-2 kd:py-3 kd:text-sm kd:select-none kd:transition-colors kd:motion-reduce:transition-none kd:duration-150 kd:[&>svg]:text-current kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:disabled:opacity-50 kd:disabled:cursor-not-allowed',
          props.disabled ? 'kd:opacity-50 kd:cursor-not-allowed' : 'kd:cursor-pointer',
          props.active
            ? 'kd:bg-background-muted kd:font-medium kd:text-foreground-default'
            : cn('kd:font-normal kd:text-foreground-default', !props.disabled && 'kd:hover:bg-background-muted kd:active:bg-background-interactive')
        )}
        onClick={() => !props.disabled && props.onClick && props.onClick()}
      >
        {props.leadingIcon}
        <Show when={props.showLeadingIcon && !props.leadingIcon}>
          <span class="kd:flex kd:shrink-0 kd:items-center kd:text-foreground-default">
            <svg aria-hidden="true" class="kd:h-4 kd:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
        </Show>
        <Show when={props.showLabel}>
          <span class="kd:flex-1 kd:truncate kd:text-left kd:text-foreground-default">{props.label}</span>
        </Show>
        <Show when={props.showBadge}>
          <span class="kd:inline-flex kd:shrink-0 kd:items-center kd:rounded-kd-xl kd:bg-primary-default kd:px-2 kd:py-0.5 kd:text-xs kd:font-medium kd:leading-none kd:text-foreground-inverse">
            {props.badgeLabel}
          </span>
        </Show>
        {props.trailingIcon}
        <Show when={props.showTrailingIcon && !props.trailingIcon}>
          <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0 kd:text-foreground-default kd:transition-transform kd:motion-reduce:transition-none kd:duration-150', props.expanded && 'kd:rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </Show>
      </button>
      <Show when={props.expanded}>
        <div class="kd:ml-4 kd:flex kd:flex-col kd:gap-1 kd:border-l kd:border-border-default kd:py-1 kd:pl-2 kd:text-sm kd:text-foreground-default">
          {props.children}
        </div>
      </Show>
    </div>
  );
}

import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS, getMenuButtonClass, getMenuSafeHref } from './utils';

export interface MenuButtonProps {
  label?: string;
  href?: string;
  target?: string;
  rel?: string;
  variant?: 'primary' | 'muted';
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  expanded?: boolean;
  hasSubmenu?: boolean;
  disabled?: boolean;
  showLabel?: boolean;
  showTrailingIcon?: boolean;
  leadingIcon?: any;
  trailingIcon?: any;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function MenuButton(props: MenuButtonProps) {
  useDefaultProps({
    label: '', href: '', target: '', rel: '', variant: 'muted', size: 'md',
    active: false, expanded: false, hasSubmenu: false, disabled: false,
    showLabel: true, showTrailingIcon: false, className: '',
  });

  return (
    <div data-slot="menu-button-wrap" class="w-full">
      <Show when={getMenuSafeHref(props.href, props.disabled) !== ''}>
        <a
          data-slot="menu-button"
          href={getMenuSafeHref(props.href, props.disabled)}
          target={props.target || undefined}
          rel={props.rel || undefined}
          aria-disabled={props.disabled || undefined}
          aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          class={getMenuButtonClass({ variant: props.variant, size: props.size, active: props.active, disabled: props.disabled, showLabel: props.showLabel, className: props.className })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <Show when={props.showLabel}><span class="flex-1 truncate text-left">{props.label}{props.children}</span></Show>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon && props.showLabel}>
            <svg aria-hidden="true" class={cn('h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none duration-150', props.expanded && 'rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </a>
      </Show>
      <Show when={getMenuSafeHref(props.href, props.disabled) === ''}>
        <button
          data-slot="menu-button"
          type="button"
          disabled={props.disabled}
          aria-disabled={props.disabled || undefined}
          aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          class={getMenuButtonClass({ variant: props.variant, size: props.size, active: props.active, disabled: props.disabled, showLabel: props.showLabel, className: props.className })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <Show when={props.showLabel}><span class="flex-1 truncate text-left">{props.label}{props.children}</span></Show>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon && props.showLabel}>
            <svg aria-hidden="true" class={cn('h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none duration-150', props.expanded && 'rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </button>
      </Show>
    </div>
  );
}

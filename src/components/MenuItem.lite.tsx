import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS, bindControllerProps, getMenuButtonClass, getMenuBadgeClass, getMenuSubClass, getMenuSafeHref } from './utils';

export interface MenuItemProps {
  label?: string; href?: string; target?: string; rel?: string;
  variant?: 'primary' | 'muted'; size?: 'sm' | 'md' | 'lg';
  active?: boolean; expanded?: boolean; defaultExpanded?: boolean; hasSubmenu?: boolean; disabled?: boolean;
  showLabel?: boolean; showLeadingIcon?: boolean; showTrailingIcon?: boolean;
  leadingIcon?: any; trailingIcon?: any; showBadge?: boolean; badgeLabel?: string;
  submenuLayout?: 'inline' | 'dropdown'; className?: string; children?: any;
  onClick?: () => void; onExpandedChange?: (expanded: boolean) => void;
}

export default function MenuItem(props: MenuItemProps) {
  useDefaultProps({
    label: '', href: '', target: '', rel: '', variant: 'muted', size: 'md',
    active: false, expanded: false, hasSubmenu: false, disabled: false,
    showLabel: true, showLeadingIcon: false, showTrailingIcon: false,
    showBadge: false, badgeLabel: '', submenuLayout: 'inline', className: '',
  });

  return (
    <div role="listitem" data-slot="menu-item" class={cn('relative flex w-full flex-col gap-1', props.className)}>
      <Show when={props.label !== '' && getMenuSafeHref(props.href, props.disabled) !== ''}>
        <a
          href={getMenuSafeHref(props.href, props.disabled)}
          target={props.target || undefined} rel={props.rel || undefined}
          aria-disabled={props.disabled || undefined} aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          class={getMenuButtonClass({ variant: props.variant, size: props.size, active: props.active, disabled: props.disabled, showLabel: props.showLabel })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <Show when={props.showLabel}><span class="flex-1 truncate text-left">{props.label}</span></Show>
          <Show when={props.showBadge && props.showLabel}><span class={getMenuBadgeClass({ active: props.active, parentVariant: props.variant })}>{props.badgeLabel}</span></Show>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon && props.showLabel}>
            <svg aria-hidden="true" class={cn('h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none duration-150', props.expanded && 'rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </a>
      </Show>
      <Show when={props.label !== '' && getMenuSafeHref(props.href, props.disabled) === ''}>
        <button
          type="button" disabled={props.disabled} aria-disabled={props.disabled || undefined}
          aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          class={getMenuButtonClass({ variant: props.variant, size: props.size, active: props.active, disabled: props.disabled, showLabel: props.showLabel })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <Show when={props.showLabel}><span class="flex-1 truncate text-left">{props.label}</span></Show>
          <Show when={props.showBadge && props.showLabel}><span class={getMenuBadgeClass({ active: props.active, parentVariant: props.variant })}>{props.badgeLabel}</span></Show>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon && props.showLabel}>
            <svg aria-hidden="true" class={cn('h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none duration-150', props.expanded && 'rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </button>
      </Show>
      <Show when={props.label === '' || props.expanded}>
        <div role={props.label !== '' ? 'list' : undefined} class={props.label !== '' ? getMenuSubClass(props.submenuLayout) : 'relative flex w-full flex-col gap-1'}>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

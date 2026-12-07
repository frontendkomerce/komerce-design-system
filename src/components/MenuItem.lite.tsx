import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS, bindControllerProps, getMenuButtonClass, getMenuBadgeClass, getMenuSubClass, getMenuSafeHref, getMenuSafeRel } from './utils';

export interface MenuItemProps {
  label?: string; href?: string; target?: string; rel?: string;
  variant?: 'primary' | 'muted'; size?: 'sm' | 'md' | 'lg';
  active?: boolean; hasActiveChild?: boolean; expanded?: boolean; defaultExpanded?: boolean; hasSubmenu?: boolean; disabled?: boolean;
  showLabel?: boolean; showTrailingIcon?: boolean;
  leadingIcon?: any; trailingIcon?: any; showBadge?: boolean; badgeLabel?: string;
  submenuLayout?: 'inline' | 'dropdown'; /** Accessible label when showLabel is false. */ ariaLabel?: string; className?: string; children?: any;
  onClick?: () => void; onExpandedChange?: (expanded: boolean) => void;
}

export default function MenuItem(props: MenuItemProps) {
  useDefaultProps({
    label: '', href: '', target: '', rel: '', variant: 'muted', size: 'md',
    active: false, hasActiveChild: false, hasSubmenu: false, disabled: false,
    showLabel: true, showTrailingIcon: false,
    showBadge: false, badgeLabel: '', submenuLayout: 'inline', ariaLabel: '', className: '',
  });

  return (
    <div data-kd role="listitem" data-slot="menu-item" class={cn('kd:relative kd:flex kd:w-full kd:flex-col kd:gap-1', props.className)}>
      <Show when={props.label !== '' && getMenuSafeHref(props.href, props.disabled) !== ''}>
        <a
          href={getMenuSafeHref(props.href, props.disabled)}
          target={props.target || undefined} rel={getMenuSafeRel(props.target, props.rel)}
          aria-disabled={props.disabled || undefined} aria-current={props.active ? 'page' : undefined}
          aria-label={props.ariaLabel || (!props.showLabel && props.label ? props.label : undefined)}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          data-active-child={props.hasActiveChild ? 'true' : undefined}
          class={getMenuButtonClass({ variant: props.variant, size: props.size, active: props.active, hasActiveChild: props.hasActiveChild, disabled: props.disabled, showLabel: props.showLabel })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <Show when={props.showLabel}><span class="kd:flex-1 kd:truncate kd:text-left">{props.label}</span></Show>
          <Show when={props.showBadge && props.showLabel}><span class={getMenuBadgeClass({ active: props.active, parentVariant: props.variant })}>{props.badgeLabel}</span></Show>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon && props.showLabel}>
            <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0 kd:transition-transform kd:motion-reduce:transition-none kd:duration-150', props.expanded && 'kd:rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </a>
      </Show>
      <Show when={props.label !== '' && getMenuSafeHref(props.href, props.disabled) === ''}>
        <button
          type="button" disabled={props.disabled} aria-disabled={props.disabled || undefined}
          aria-label={props.ariaLabel || (!props.showLabel && props.label ? props.label : undefined)}
          aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          data-active-child={props.hasActiveChild ? 'true' : undefined}
          class={getMenuButtonClass({ variant: props.variant, size: props.size, active: props.active, hasActiveChild: props.hasActiveChild, disabled: props.disabled, showLabel: props.showLabel })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <Show when={props.showLabel}><span class="kd:flex-1 kd:truncate kd:text-left">{props.label}</span></Show>
          <Show when={props.showBadge && props.showLabel}><span class={getMenuBadgeClass({ active: props.active, parentVariant: props.variant })}>{props.badgeLabel}</span></Show>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon && props.showLabel}>
            <svg aria-hidden="true" class={cn('kd:h-4 kd:w-4 kd:shrink-0 kd:transition-transform kd:motion-reduce:transition-none kd:duration-150', props.expanded && 'kd:rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </button>
      </Show>
      <Show when={props.label === '' || props.expanded}>
        <div role={props.label !== '' ? 'list' : undefined} class={props.label !== '' ? getMenuSubClass(props.submenuLayout) : 'kd:relative kd:flex kd:w-full kd:flex-col kd:gap-1'}>
          {props.children}
        </div>
      </Show>
    </div>
  );
}

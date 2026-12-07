import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS, getMenuButtonClass, getMenuSafeHref, getMenuSafeRel } from './utils';

export interface MenuSubButtonProps {
  label?: string;
  href?: string;
  target?: string;
  rel?: string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  hasActiveChild?: boolean;
  expanded?: boolean;
  hasSubmenu?: boolean;
  disabled?: boolean;
  showTrailingIcon?: boolean;
  leadingIcon?: any;
  trailingIcon?: any;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function MenuSubButton(props: MenuSubButtonProps) {
  useDefaultProps({
    label: '', href: '', target: '', rel: '', size: 'sm',
    active: false, hasActiveChild: false, expanded: false, hasSubmenu: false, disabled: false,
    showTrailingIcon: false, className: '',
  });

  return (
    <div data-kd data-slot="menu-sub-button-wrap" class="kd:w-full">
      <Show when={getMenuSafeHref(props.href, props.disabled) !== ''}>
        <a
          data-slot="menu-sub-button"
          href={getMenuSafeHref(props.href, props.disabled)}
          target={props.target || undefined}
          rel={getMenuSafeRel(props.target, props.rel)}
          aria-disabled={props.disabled || undefined}
          aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          data-active-child={props.hasActiveChild ? 'true' : undefined}
          class={getMenuButtonClass({ variant: 'muted', size: props.size, active: props.active, hasActiveChild: props.hasActiveChild, disabled: props.disabled, showLabel: true, className: props.className })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <span class="kd:flex-1 kd:truncate kd:text-left">{props.label}{props.children}</span>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon}>
            <svg aria-hidden="true" class={cn('kd:h-3.5 kd:w-3.5 kd:shrink-0 kd:transition-transform kd:motion-reduce:transition-none kd:duration-150', props.expanded && 'kd:rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </a>
      </Show>
      <Show when={getMenuSafeHref(props.href, props.disabled) === ''}>
        <button
          data-slot="menu-sub-button"
          type="button"
          disabled={props.disabled}
          aria-disabled={props.disabled || undefined}
          aria-current={props.active ? 'page' : undefined}
          aria-expanded={props.hasSubmenu || props.expanded ? Boolean(props.expanded) : undefined}
          data-active-child={props.hasActiveChild ? 'true' : undefined}
          class={getMenuButtonClass({ variant: 'muted', size: props.size, active: props.active, hasActiveChild: props.hasActiveChild, disabled: props.disabled, showLabel: true, className: props.className })}
          onClick={() => !props.disabled && props.onClick && props.onClick()}
        >
          {props.leadingIcon}
          <span class="kd:flex-1 kd:truncate kd:text-left">{props.label}{props.children}</span>
          {props.trailingIcon}
          <Show when={(props.hasSubmenu || props.showTrailingIcon) && !props.trailingIcon}>
            <svg aria-hidden="true" class={cn('kd:h-3.5 kd:w-3.5 kd:shrink-0 kd:transition-transform kd:motion-reduce:transition-none kd:duration-150', props.expanded && 'kd:rotate-90')} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.chevronRight} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </button>
      </Show>
    </div>
  );
}

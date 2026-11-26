import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getListItemState, sanitizeHref, type ListMarkerType, type ListDotTone, type ListSize } from './utils';

export interface ListItemProps {
  value?: string;
  badge?: string;
  description?: string;
  markerType?: ListMarkerType | string;
  marker?: any;
  trailing?: any;
  index?: number;
  dotTone?: ListDotTone | string;
  size?: ListSize | string;
  href?: string;
  selected?: boolean;
  disabled?: boolean;
  divider?: boolean;
  className?: string;
  children?: any;
  onClick?: () => void;
}

export default function ListItem(props: ListItemProps) {
  useDefaultProps({ value: '', badge: '', description: '', markerType: 'dot', index: 0, dotTone: 'series-1', size: 'sm', href: '', selected: false, disabled: false, divider: false, className: '' });

  return (
    <div data-kd role="listitem" data-kd-list-item class={cn('kd:w-full', props.divider && 'kd:border-b kd:border-border-default kd:pb-2', props.className)}>
      <div
        role={props.onClick && !sanitizeHref(props.href) ? 'button' : undefined}
        tabIndex={props.onClick && !sanitizeHref(props.href) && !props.disabled ? 0 : undefined}
        aria-disabled={props.disabled ? true : undefined}
        aria-current={props.selected ? 'true' : undefined}
        onClick={() => !props.disabled && props.onClick && props.onClick()}
        onKeyDown={(e) => !props.disabled && !sanitizeHref(props.href) && (e.key === 'Enter' || e.key === ' ') && props.onClick && props.onClick()}
        class={cn(
          'kd:relative kd:flex kd:w-full kd:flex-row kd:justify-between',
          props.description ? 'kd:items-start' : 'kd:items-center',
          getListItemState({ size: props.size }).rowGapClass,
          (props.onClick || Boolean(sanitizeHref(props.href)) || props.selected) && 'kd:rounded-kd-md kd:px-2 kd:py-1.5 kd:transition-colors kd:motion-reduce:transition-none kd:duration-150 kd:focus:outline-none kd:focus-visible:ring-2 kd:focus-visible:ring-focus-ring-primary kd:focus-within:ring-2 kd:focus-within:ring-focus-ring-primary',
          props.selected && 'kd:bg-background-muted',
          (props.onClick || Boolean(sanitizeHref(props.href))) && (props.disabled ? 'kd:cursor-not-allowed kd:opacity-50' : 'kd:cursor-pointer kd:hover:bg-background-muted kd:active:bg-background-interactive'),
          props.disabled && 'kd:opacity-50'
        )}
      >
        <Show when={sanitizeHref(props.href) && !props.disabled}>
          <a href={sanitizeHref(props.href)} aria-label={props.description || props.value || undefined} class="kd:absolute kd:inset-0 kd:z-10 kd:rounded-kd-md kd:focus:outline-none" />
        </Show>
        <div class={cn('kd:flex kd:min-w-0 kd:flex-1 kd:flex-row kd:justify-start', props.description ? 'kd:items-start' : 'kd:items-center', getListItemState({ size: props.size }).rowGapClass)}>
          <Show when={props.marker}>
            <span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center', getListItemState({ size: props.size, dotTone: props.dotTone }).titleTextClass, getListItemState({ dotTone: props.dotTone }).toneTextClass)}>{props.marker}</span>
          </Show>
          <Show when={!props.marker && props.badge}>
            <span class={cn('kd:flex kd:shrink-0 kd:items-center kd:justify-center kd:rounded-kd-sm kd:bg-background-muted kd:font-semibold kd:text-foreground-default', getListItemState({ size: props.size }).badgeSizeClass)}>{props.badge}</span>
          </Show>
          <Show when={!props.marker && !props.badge && getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isDot}>
            <span aria-hidden="true" class={cn('kd:shrink-0 kd:rounded-full', props.description && 'kd:mt-1.5', getListItemState({ size: props.size }).dotSizeClass, getListItemState({ dotTone: props.dotTone }).dotBgClass)} />
          </Show>
          <Show when={!props.marker && !props.badge && !getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isDot && !getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isHidden}>
            <span aria-hidden="true" data-kd-counter-marker={getListItemState({ markerType: props.markerType, index: props.index }).useCssCounter ? props.markerType : undefined} class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center kd:font-semibold kd:select-none', getListItemState({ markerType: props.markerType }).isOrdered && 'kd:min-w-[1.25rem] kd:tabular-nums', getListItemState({ size: props.size }).titleTextClass, getListItemState({ dotTone: props.dotTone }).toneTextClass)}>
              <span>{getListItemState({ markerType: props.markerType, index: props.index, dotTone: props.dotTone }).markerText}</span>
            </span>
          </Show>
          <div class="kd:flex kd:min-w-0 kd:flex-1 kd:flex-col kd:items-start kd:justify-start kd:gap-0.5">
            <span class={cn('kd:w-full kd:truncate kd:font-normal kd:text-foreground-default', props.description && 'kd:font-medium', getListItemState({ size: props.size }).titleTextClass)}>{props.children}</span>
            <Show when={props.description}>
              <span class={cn('kd:w-full kd:break-words kd:font-normal kd:text-foreground-muted', getListItemState({ size: props.size }).descTextClass)}>{props.description}</span>
            </Show>
          </div>
        </div>
        <Show when={props.value || props.trailing}>
          <div class="kd:inline-flex kd:shrink-0 kd:flex-row kd:items-center kd:gap-2">
            <Show when={props.value}><span class={cn('kd:shrink-0 kd:font-semibold kd:text-foreground-default', getListItemState({ size: props.size }).titleTextClass)}>{props.value}</span></Show>
            <Show when={props.trailing}><span class="kd:inline-flex kd:shrink-0 kd:items-center">{props.trailing}</span></Show>
          </div>
        </Show>
      </div>
    </div>
  );
}

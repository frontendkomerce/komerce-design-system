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
    <div
      role="listitem"
      data-kd-list-item
      class={cn('w-full', props.divider && 'border-b border-border-default pb-2', props.className)}
    >
      <div
        role={props.onClick && !sanitizeHref(props.href) ? 'button' : undefined}
        tabIndex={props.onClick && !sanitizeHref(props.href) && !props.disabled ? 0 : undefined}
        aria-disabled={props.disabled ? true : undefined}
        aria-current={props.selected ? 'true' : undefined}
        onClick={() => !props.disabled && props.onClick && props.onClick()}
        onKeyDown={(e) => !props.disabled && !sanitizeHref(props.href) && (e.key === 'Enter' || e.key === ' ') && props.onClick && props.onClick()}
        class={cn(
          'relative flex w-full flex-row justify-between',
          props.description ? 'items-start' : 'items-center',
          getListItemState({ size: props.size }).rowGapClass,
          (props.onClick || Boolean(sanitizeHref(props.href)) || props.selected) && 'rounded-kd-md px-2 py-1.5 transition-colors motion-reduce:transition-none duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring-primary focus-within:ring-2 focus-within:ring-focus-ring-primary',
          props.selected && 'bg-background-muted',
          (props.onClick || Boolean(sanitizeHref(props.href))) && (props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-background-muted active:bg-background-interactive'),
          props.disabled && 'opacity-50'
        )}
      >
        <Show when={sanitizeHref(props.href) && !props.disabled}>
          <a href={sanitizeHref(props.href)} aria-label={props.description || props.value || undefined} class="absolute inset-0 z-10 rounded-kd-md focus:outline-none" />
        </Show>
        <div class={cn('flex min-w-0 flex-1 flex-row justify-start', props.description ? 'items-start' : 'items-center', getListItemState({ size: props.size }).rowGapClass)}>
          <Show when={props.marker}>
            <span class={cn('inline-flex shrink-0 items-center justify-center', getListItemState({ size: props.size, dotTone: props.dotTone }).titleTextClass, getListItemState({ dotTone: props.dotTone }).toneTextClass)}>{props.marker}</span>
          </Show>
          <Show when={!props.marker && props.badge}>
            <span class={cn('flex shrink-0 items-center justify-center rounded-kd-sm bg-background-muted font-semibold text-foreground-default', getListItemState({ size: props.size }).badgeSizeClass)}>{props.badge}</span>
          </Show>
          <Show when={!props.marker && !props.badge && getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isDot}>
            <span aria-hidden="true" class={cn('shrink-0 rounded-full', props.description && 'mt-1.5', getListItemState({ size: props.size }).dotSizeClass, getListItemState({ dotTone: props.dotTone }).dotBgClass)} />
          </Show>
          <Show when={!props.marker && !props.badge && !getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isDot && !getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isHidden}>
            <span aria-hidden="true" data-kd-counter-marker={getListItemState({ markerType: props.markerType, index: props.index }).useCssCounter ? props.markerType : undefined} class={cn('inline-flex shrink-0 items-center justify-center font-semibold select-none', getListItemState({ markerType: props.markerType }).isOrdered && 'min-w-[1.25rem] tabular-nums', getListItemState({ size: props.size }).titleTextClass, getListItemState({ dotTone: props.dotTone }).toneTextClass)}>
              <span>{getListItemState({ markerType: props.markerType, index: props.index, dotTone: props.dotTone }).markerText}</span>
            </span>
          </Show>
          <div class="flex min-w-0 flex-1 flex-col items-start justify-start gap-0.5">
            <span class={cn('w-full truncate font-normal text-foreground-default', props.description && 'font-medium', getListItemState({ size: props.size }).titleTextClass)}>{props.children}</span>
            <Show when={props.description}>
              <span class={cn('w-full break-words font-normal text-foreground-muted', getListItemState({ size: props.size }).descTextClass)}>{props.description}</span>
            </Show>
          </div>
        </div>
        <Show when={props.value || props.trailing}>
          <div class="inline-flex shrink-0 flex-row items-center gap-2">
            <Show when={props.value}><span class={cn('shrink-0 font-semibold text-foreground-default', getListItemState({ size: props.size }).titleTextClass)}>{props.value}</span></Show>
            <Show when={props.trailing}><span class="inline-flex shrink-0 items-center">{props.trailing}</span></Show>
          </div>
        </Show>
      </div>
    </div>
  );
}

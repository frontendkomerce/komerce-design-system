import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getListItemState, type ListMarkerType, type ListDotTone, type ListSize } from './utils';

export interface ListItemProps {
  markerType?: ListMarkerType | string;
  marker?: any;
  index?: number;
  dotTone?: ListDotTone | string;
  size?: ListSize | string;
  className?: string;
  children?: any;
}

export default function ListItem(props: ListItemProps) {
  useDefaultProps({ markerType: 'dot', index: 0, dotTone: 'series-1', size: 'sm', className: '' });

  return (
    <div data-kd role="listitem" data-kd-list-item class={cn('kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start', getListItemState({ size: props.size }).rowGapClass, props.className)}>
      <Show when={props.marker}>
        <span class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center', getListItemState({ size: props.size }).titleTextClass, getListItemState({ dotTone: props.dotTone }).toneTextClass)}>{props.marker}</span>
      </Show>
      <Show when={!props.marker && getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isDot}>
        <span aria-hidden="true" class={cn('kd:shrink-0 kd:rounded-full', getListItemState({ size: props.size }).dotSizeClass, getListItemState({ dotTone: props.dotTone }).dotBgClass)} />
      </Show>
      <Show when={!props.marker && !getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isDot && !getListItemState({ markerType: props.markerType, dotTone: props.dotTone }).isHidden}>
        <span aria-hidden="true" data-kd-counter-marker={getListItemState({ markerType: props.markerType, index: props.index }).useCssCounter ? props.markerType : undefined} class={cn('kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center kd:font-semibold kd:select-none', getListItemState({ markerType: props.markerType }).isOrdered && 'kd:min-w-[1.25rem] kd:tabular-nums', getListItemState({ size: props.size }).titleTextClass, getListItemState({ dotTone: props.dotTone }).toneTextClass)}>
          <span>{getListItemState({ markerType: props.markerType, index: props.index, dotTone: props.dotTone }).markerText}</span>
        </span>
      </Show>
      <div class={cn('kd:flex kd:min-w-0 kd:flex-1 kd:flex-row kd:items-center kd:justify-between kd:gap-2 kd:font-normal kd:text-foreground-default', getListItemState({ size: props.size }).titleTextClass)}>
        {props.children}
      </div>
    </div>
  );
}

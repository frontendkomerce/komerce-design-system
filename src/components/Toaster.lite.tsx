import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { bindControllerProps, cn, formatToasterCount } from './utils';
import type { FloatingPlacement, FloatingRegion, OverlayControllerHandle, OverlayToastEntry, SwipeDirection } from './utils';
import Toast from './Toast.lite';
import ToastViewport from './ToastViewport.lite';

export interface ToasterProps {
  id?: string; controller?: OverlayControllerHandle; placement?: FloatingPlacement;
  visibleToasts?: number; expand?: boolean; gap?: number; maxHeight?: number;
  closeButton?: boolean; draggable?: boolean; swipeThreshold?: number; swipeDirections?: SwipeDirection[];
  hotkey?: string | boolean; ariaLabel?: string; clearAllLabel?: string; countLabel?: string | ((count: number) => string); className?: string;
  /** @internal */ regions?: FloatingRegion<OverlayToastEntry>[];
  /** @internal */ onRegionEnter?: (placement: string) => void;
  /** @internal */ onRegionLeave?: (placement: string) => void;
  /** @internal */ onRegionFocus?: (placement: string) => void;
  /** @internal */ onRegionBlur?: (event: unknown) => void;
  /** @internal */ onRegionKeyDown?: (event: unknown) => void;
  /** @internal */ onToastDismiss?: (payload: string | { id: string; direction?: SwipeDirection | null }) => void;
  /** @internal */ onToastAction?: (id: string) => void;
  /** @internal */ onToastDragChange?: (dragging: boolean) => void;
  /** @internal */ onDismissAll?: () => void;
}

export default function Toaster(props: ToasterProps) {
  useDefaultProps({
    placement: 'top-right', visibleToasts: 3, expand: false, gap: 10, maxHeight: 460,
    closeButton: false, draggable: true, swipeThreshold: 56, hotkey: 'Alt+t', ariaLabel: 'Notifications', clearAllLabel: 'Clear all', countLabel: '', className: '',
  });

  return (
    <div data-kd id={props.id || undefined} class="kd:contents">
      <For each={props.regions}>
        {(region) => (
          <ToastViewport
            key={region.placement} placement={region.placement} expanded={region.expanded} scrollable={region.expanded}
            ariaLabel={props.ariaLabel || 'Notifications'} className={props.className}
          >
            <div
              data-toaster-region={region.placement}
              class={cn('kd:relative kd:w-full kd:shrink-0', region.expanded && 'kd:flex kd:flex-col kd:gap-2.5')}
              style={region.expanded ? undefined : { minHeight: `${region.trackH}px` }}
              onMouseEnter={() => props.onRegionEnter && props.onRegionEnter(region.placement)}
              onMouseLeave={() => props.onRegionLeave && props.onRegionLeave(region.placement)}
              onFocus={() => props.onRegionFocus && props.onRegionFocus(region.placement)}
              onBlur={(event) => props.onRegionBlur && props.onRegionBlur(event)}
              onKeyDown={(event) => props.onRegionKeyDown && props.onRegionKeyDown(event)}
            >
              <Show when={region.expanded && region.activeCount > 1}>
                <div class="kd:flex kd:items-center kd:justify-between kd:px-1 kd:pb-0.5 kd:text-xs kd:text-foreground-muted">
                  <span class="kd:font-medium">{formatToasterCount(props.countLabel, region.activeCount)}</span>
                  <button type="button" class="kd:cursor-pointer kd:rounded-kd-md kd:px-1.5 kd:py-0.5 kd:text-xs kd:font-medium kd:text-foreground-muted kd:hover:bg-background-muted kd:hover:text-foreground-default" onClick={() => props.onDismissAll && props.onDismissAll()}>{props.clearAllLabel}</button>
                </div>
              </Show>
              <For each={region.cards}>
                {(card) => (
                  <div key={card.entry.id} style={card.style}>
                    <Toast
                      id={card.entry.id} open={true} type={card.entry.type} placement="inline"
                      title={card.entry.title} description={card.entry.description} showDescription={card.entry.showDescription}
                      actionText={card.entry.actionText} showAction={card.entry.showAction}
                      showClose={!!(props.closeButton || card.entry.showClose)}
                      timestamp={card.entry.timestamp} showTimestamp={card.entry.showTimestamp}
                      duration={0} draggable={props.draggable} swipeThreshold={props.swipeThreshold} swipeDirections={props.swipeDirections}
                      onClose={(direction) => props.onToastDismiss && props.onToastDismiss({ id: card.entry.id, direction })}
                      onAction={() => props.onToastAction && props.onToastAction(card.entry.id)}
                      onDragStateChange={(dragging) => props.onToastDragChange && props.onToastDragChange(dragging)}
                    />
                  </div>
                )}
              </For>
            </div>
          </ToastViewport>
        )}
      </For>
    </div>
  );
}

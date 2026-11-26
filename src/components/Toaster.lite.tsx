import { useDefaultProps, For } from '@builder.io/mitosis';
import { bindControllerProps } from './utils';
import type { FloatingPlacement, FloatingRegion, OverlayControllerHandle, OverlayToastEntry, SwipeDirection } from './utils';
import Toast from './Toast.lite';
import ToastViewport from './ToastViewport.lite';

export interface ToasterProps {
  id?: string;
  controller?: OverlayControllerHandle;
  placement?: FloatingPlacement;
  visibleToasts?: number;
  expand?: boolean;
  gap?: number;
  maxHeight?: number;
  closeButton?: boolean;
  draggable?: boolean;
  swipeThreshold?: number;
  swipeDirections?: SwipeDirection[];
  hotkey?: string | boolean;
  ariaLabel?: string;
  className?: string;
  /** @internal */ regions?: FloatingRegion<OverlayToastEntry>[];
  /** @internal */ onRegionEnter?: (placement: string) => void;
  /** @internal */ onRegionLeave?: (placement: string) => void;
  /** @internal */ onRegionFocus?: (placement: string) => void;
  /** @internal */ onRegionBlur?: (event: unknown) => void;
  /** @internal */ onRegionKeyDown?: (event: unknown) => void;
  /** @internal */ onToastDismiss?: (id: string) => void;
  /** @internal */ onToastAction?: (id: string) => void;
  /** @internal */ onDismissAll?: () => void;
}

export default function Toaster(props: ToasterProps) {
  useDefaultProps({
    placement: 'top-right', visibleToasts: 3, expand: false, gap: 10, maxHeight: 380,
    closeButton: false, draggable: true, swipeThreshold: 56, hotkey: 'Alt+t', ariaLabel: 'Notifications', className: '',
  });

  return (
    <div data-kd id={props.id || undefined} class="kd:contents">
      <For each={props.regions}>
        {(region) => (
          <ToastViewport
            key={region.placement} placement={region.placement} expanded={region.expanded} scrollable={region.expanded}
            ariaLabel={props.ariaLabel || 'Notifications'} inlineStyle={{ height: `${region.viewportH}px` }} className={props.className}
          >
            <div
              data-toaster-region={region.placement}
              class="kd:relative kd:w-full kd:shrink-0"
              style={{ height: `${region.trackH}px` }}
              onMouseEnter={() => props.onRegionEnter && props.onRegionEnter(region.placement)}
              onMouseLeave={() => props.onRegionLeave && props.onRegionLeave(region.placement)}
              onFocus={() => props.onRegionFocus && props.onRegionFocus(region.placement)}
              onBlur={(event) => props.onRegionBlur && props.onRegionBlur(event)}
              onKeyDown={(event) => props.onRegionKeyDown && props.onRegionKeyDown(event)}
            >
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
                      onClose={() => props.onToastDismiss && props.onToastDismiss(card.entry.id)}
                      onAction={() => props.onToastAction && props.onToastAction(card.entry.id)}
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

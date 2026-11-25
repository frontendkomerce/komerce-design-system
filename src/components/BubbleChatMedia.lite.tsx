import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, ICON_PATHS } from './utils';

export interface BubbleChatMediaProps {
  kind?: 'image' | 'video';
  children?: any;
  className?: string;
}

export default function BubbleChatMedia(props: BubbleChatMediaProps) {
  useDefaultProps({
    kind: 'image',
    className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:gap-1', props.className)}>
      <div class="kd:flex kd:h-32 kd:w-60 kd:flex-col kd:items-center kd:justify-center kd:rounded-kd-xl kd:bg-background-subtle kd:px-4 kd:py-12 kd:text-foreground-muted">
        <Show when={props.kind === 'video'}>
          <div class="kd:flex kd:h-10 kd:w-10 kd:flex-row kd:items-center kd:justify-center kd:rounded-full kd:bg-background-default kd:p-1.5 kd:shadow-md">
            <svg aria-hidden="true" class="kd:h-4 kd:w-4 kd:shrink-0 kd:text-foreground-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d={ICON_PATHS.video} stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
        </Show>
        <Show when={props.kind === 'image'}>
          <svg aria-hidden="true" class="kd:h-8 kd:w-8 kd:shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d={ICON_PATHS.image} stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </Show>
      </div>
      {props.children}
    </div>
  );
}

import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva, getAvatarState } from './utils';

export interface AvatarProps {
  size?: 'mini' | 'small' | 'regular' | 'large' | 'x-large';
  type?: 'image' | 'initials' | 'icon';
  showStatus?: boolean;
  initialsText?: string;
  src?: string;
  alt?: string;
  icon?: any;
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
}

export default function Avatar(props: AvatarProps) {
  useDefaultProps({
    size: 'mini', type: 'image', showStatus: true, initialsText: 'AB',
    src: '', alt: '', status: 'online', className: '',
  });

  return (
    <span data-kd
      role="img"
      aria-label={getAvatarState(props).accessibleName}
      class={cn(
        'kd:relative kd:inline-flex kd:shrink-0 kd:items-center kd:justify-center kd:rounded-full kd:bg-background-muted',
        cva(props.size, {
          mini: 'kd:h-6 kd:w-6 kd:text-xs',
          small: 'kd:h-8 kd:w-8 kd:text-xs',
          regular: 'kd:h-9 kd:w-9 kd:text-sm',
          large: 'kd:h-10 kd:w-10 kd:text-base',
          'x-large': 'kd:h-14 kd:w-14 kd:text-xl',
        }, 'mini'),
        props.className
      )}
    >
      <Show when={props.type === 'image'}>
        <img src={props.src} alt="" class="kd:h-full kd:w-full kd:rounded-full kd:object-cover" />
      </Show>
      <Show when={props.type === 'icon'}>
        {props.icon}
        <Show when={!props.icon}>
          <svg
            aria-hidden="true"
            class={cn(
              'kd:shrink-0 kd:text-foreground-subtle',
              cva(props.size, { mini: 'kd:h-3 kd:w-3', small: 'kd:h-4 kd:w-4', regular: 'kd:h-4 kd:w-4', large: 'kd:h-5 kd:w-5', 'x-large': 'kd:h-7 kd:w-7' }, 'mini')
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
          >
            <circle cx="12" cy="8" r="3.5" />
            <path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke-linecap="round" />
          </svg>
        </Show>
      </Show>
      <Show when={props.type === 'initials'}>
        <span aria-hidden="true" class="kd:text-center kd:font-semibold kd:uppercase kd:leading-none kd:text-foreground-subtle">
          {props.initialsText}
        </span>
      </Show>
      <Show when={props.showStatus}>
        <span
          class={cn(
            'kd:absolute kd:bottom-0 kd:right-0 kd:h-2 kd:w-2 kd:rounded-full kd:border-2 kd:border-background-default',
            cva(props.status, {
              offline: 'kd:bg-background-interactive',
              busy: 'kd:bg-destructive-default',
              away: 'kd:bg-warning-default',
              online: 'kd:bg-success-default',
            }, 'online')
          )}
          aria-hidden="true"
        />
      </Show>
    </span>
  );
}

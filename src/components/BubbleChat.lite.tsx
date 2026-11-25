import { useDefaultProps } from '@builder.io/mitosis';
import { cn } from './utils';

export interface BubbleChatProps {
  direction?: 'incoming' | 'outgoing';
  state?: 'default' | 'error';
  children?: any;
  className?: string;
}

export default function BubbleChat(props: BubbleChatProps) {
  useDefaultProps({
    direction: 'incoming',
    state: 'default',
    className: '',
  });

  return (
    <div data-kd
      class={cn(
        'kd:flex kd:w-full',
        props.direction === 'outgoing' ? 'kd:justify-end' : 'kd:justify-start',
        props.className
      )}
    >
      <div
        class={cn(
          'kd:flex kd:max-w-xs kd:flex-col kd:justify-start kd:gap-1 kd:rounded-kd-2xl kd:text-sm kd:font-normal',
          props.direction === 'outgoing' ? 'kd:items-end kd:px-4 kd:py-4' : 'kd:items-start kd:px-3 kd:py-3',
          props.state === 'error'
            ? 'kd:border kd:border-destructive-border kd:bg-destructive-subtle kd:text-foreground-default'
            : props.direction === 'outgoing'
              ? 'kd:border kd:border-border-default kd:bg-background-default kd:text-foreground-default'
              : 'kd:bg-background-muted kd:text-foreground-default'
        )}
      >
        {props.children}
      </div>
    </div>
  );
}

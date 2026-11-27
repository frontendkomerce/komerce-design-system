import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface StatProps {
  label?: string;
  value?: string;
  size?: 'sm' | 'md' | 'lg';
  muted?: boolean;
  reversed?: boolean;
  className?: string;
  children?: any;
}

export default function Stat(props: StatProps) {
  useDefaultProps({
    label: '',
    value: '',
    size: 'md',
    muted: false,
    reversed: false,
    className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:min-w-0 kd:flex-col kd:items-start kd:justify-start kd:gap-0.5', props.className)}>
      <Show when={!props.reversed && Boolean(props.label)}>
        <span class="kd:max-w-full kd:truncate kd:text-xs kd:font-normal kd:text-foreground-muted">{props.label}</span>
      </Show>
      <Show when={props.value}>
        <span
          class={cn(
            'kd:max-w-full kd:truncate kd:font-semibold',
            cva(props.size, { sm: 'kd:text-base kd:leading-5', md: 'kd:text-xl kd:leading-6', lg: 'kd:text-2xl kd:leading-7' }, 'md'),
            props.muted ? 'kd:text-foreground-muted' : 'kd:text-foreground-default'
          )}
        >
          {props.value}
        </span>
      </Show>
      <Show when={props.reversed && Boolean(props.label)}>
        <span class="kd:max-w-full kd:truncate kd:text-xs kd:font-normal kd:text-foreground-muted">{props.label}</span>
      </Show>
      <Show when={props.children}>{props.children}</Show>
    </div>
  );
}

import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, cva } from './utils';

export interface ListItemProps {
  value?: string;
  badge?: string;
  dotTone?: 'series-1' | 'series-2' | 'series-3' | 'muted' | 'none';
  className?: string;
  children?: any;
}

export default function ListItem(props: ListItemProps) {
  useDefaultProps({
    value: '',
    badge: '',
    dotTone: 'series-1',
    className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-between kd:gap-2', props.className)}>
      <div class="kd:flex kd:min-w-0 kd:flex-row kd:items-center kd:justify-start kd:gap-2">
        <Show when={props.badge}>
          <span class="kd:flex kd:h-5 kd:items-center kd:justify-center kd:rounded-kd-sm kd:bg-background-muted kd:px-1 kd:py-0.5 kd:text-xs kd:font-semibold kd:text-foreground-default">
            {props.badge}
          </span>
        </Show>
        <Show when={!props.badge && props.dotTone !== 'none'}>
          <span
            class={cn(
              'kd:h-1.5 kd:w-1.5 kd:shrink-0 kd:rounded-full',
              cva(
                props.dotTone,
                {
                  'series-1': 'kd:bg-chart-series-1',
                  'series-2': 'kd:bg-chart-series-2',
                  'series-3': 'kd:bg-chart-series-3',
                  muted: 'kd:bg-foreground-muted',
                },
                'series-1'
              )
            )}
            aria-hidden="true"
          />
        </Show>
        <span class="kd:truncate kd:text-xs kd:font-normal kd:text-foreground-default">{props.children}</span>
      </div>
      <Show when={props.value}>
        <span class="kd:shrink-0 kd:text-xs kd:font-semibold kd:text-foreground-default">{props.value}</span>
      </Show>
    </div>
  );
}

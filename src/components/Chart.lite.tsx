import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, type ChartTooltipContext } from './utils';

export interface ChartLegendEntry { label: string; colorClass: string; }
export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartProps {
  title?: string;
  description?: string;
  className?: string;
  children?: any;
}

export default function Chart(props: ChartProps) {
  useDefaultProps({
    title: '',
    description: '',
    className: '',
  });

  return (
    <figure data-kd
      class={cn(
        'kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-4 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:px-5 kd:py-5 kd:shadow-sm',
        props.className
      )}
    >
      <Show when={props.title || props.description}>
        <figcaption class="kd:flex kd:flex-col kd:items-start kd:justify-start kd:gap-1">
          <Show when={props.title}>
            <span class="kd:text-base kd:leading-6 kd:font-semibold kd:text-foreground-default">{props.title}</span>
          </Show>
          <Show when={props.description}>
            <span class="kd:text-sm kd:font-normal kd:text-foreground-muted">{props.description}</span>
          </Show>
        </figcaption>
      </Show>
      {props.children}
    </figure>
  );
}

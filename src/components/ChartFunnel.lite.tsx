import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartFunnelState, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';
import type { ChartDataPoint } from './Chart.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartFunnelProps {
  data?: ChartDataPoint[];
  showDataLabels?: boolean;
  formatTooltip?: (ctx: ChartTooltipContext) => string;
  formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  ariaLabel?: string;
  className?: string;
}

export default function ChartFunnel(props: ChartFunnelProps) {
  useDefaultProps({
    data: [],
    showDataLabels: true,
    ariaLabel: 'Funnel chart',
    className: '',
  });

  return (
    <div data-kd
      role="figure"
      aria-label={props.ariaLabel}
      class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}
    >
      <ChartDataTable caption={props.ariaLabel} data={props.data} />
      <For each={getChartFunnelState(props.data, props.formatTooltip, props.formatValue).steps}>
        {(step) => (
          <div key={step.key} class="kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-3">
            <span class="kd:w-16 kd:shrink-0 kd:truncate kd:text-right kd:text-xs kd:font-medium kd:text-foreground-muted">
              {step.label}
            </span>
            <div class="kd:flex kd:flex-1 kd:flex-row kd:items-center kd:justify-start kd:gap-2.5">
              <div
                data-floating-anchor
                onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: step.tooltipText, label: step.label, data: step })}
                onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
                class={cn('kd:h-7 kd:rounded-kd-sm kd:transition-all kd:motion-reduce:transition-none kd:duration-150', step.colorClass)}
                style={{ width: step.width }}
              />
              <Show when={props.showDataLabels}>
                <span class="kd:shrink-0 kd:text-xs kd:font-semibold kd:text-foreground-default">
                  {step.displayValue}
                </span>
              </Show>
            </div>
          </div>
        )}
      </For>
    </div>
  );
}

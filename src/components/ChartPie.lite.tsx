import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, cva, getChartPieState, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartPoint { label: string; value: number; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartPieProps {
  data?: ChartPoint[]; innerRadius?: number; centerLabel?: string;
  showDataLabels?: boolean;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  chartClassName?: string; centerLabelClassName?: string; ariaLabel?: string; className?: string;
}

export default function ChartPie(props: ChartPieProps) {
  useDefaultProps({
    data: [], innerRadius: 0, centerLabel: '', showDataLabels: true,
    chartClassName: 'kd:h-40 kd:w-40', centerLabelClassName: 'kd:w-20 kd:text-base', ariaLabel: 'Pie chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:relative kd:flex kd:w-full kd:items-center kd:justify-center', props.className)}>
      <div class="kd:relative kd:flex kd:items-center kd:justify-center">
        <ChartDataTable caption={props.ariaLabel} data={props.data} />
        <svg class={cn('kd:shrink-0 kd:-rotate-90', props.chartClassName)} viewBox="0 0 100 100" role="img" aria-label={props.ariaLabel}>
          <For each={getChartPieState(props.data, props.innerRadius, props.formatTooltip, props.formatValue).slices}>
            {(slice) => (
              <circle
                key={slice.key}
                cx="50"
                cy="50"
                r={getChartPieState(props.data, props.innerRadius, props.formatTooltip, props.formatValue).ringRadius}
                fill="none"
                class={cva(String(slice.seriesIndex), {
                  '0': 'kd:stroke-chart-series-1',
                  '1': 'kd:stroke-chart-series-2',
                  '2': 'kd:stroke-chart-series-3',
                  '3': 'kd:stroke-chart-series-4',
                  '4': 'kd:stroke-chart-series-5',
                }, '0')}
                stroke-width={getChartPieState(props.data, props.innerRadius, props.formatTooltip, props.formatValue).ringWidth}
                stroke-dasharray={slice.dashArray}
                stroke-dashoffset={slice.dashOffset}
              />
            )}
          </For>
        </svg>
        <For each={getChartPieState(props.data, props.innerRadius, props.formatTooltip, props.formatValue).slices}>
          {(slice) => (
            <div
              key={slice.key}
              data-floating-anchor
              onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: slice.tooltipText, label: slice.label, data: slice })}
              onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
              class="kd:absolute kd:z-10 kd:h-7 kd:w-7 kd:-translate-x-1/2 kd:-translate-y-1/2 kd:rounded-full"
              style={{ left: slice.left, top: slice.top }}
            />
          )}
        </For>
        <Show when={(props.innerRadius || 0) > 0 && props.showDataLabels}>
          <div class="kd:pointer-events-none kd:absolute kd:inset-0 kd:flex kd:flex-col kd:items-center kd:justify-center kd:p-2 kd:text-center">
            <span class={cn('kd:truncate kd:font-semibold kd:text-foreground-default', props.centerLabelClassName)}>
              {props.centerLabel || getChartPieState(props.data, props.innerRadius, props.formatTooltip, props.formatValue).displayTotal}
            </span>
          </div>
        </Show>
      </div>
    </div>
  );
}

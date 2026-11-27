import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getChartGaugeState, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';

export interface ChartGaugeProps {
  value?: number; min?: number; max?: number; label?: string; tooltip?: string | ((ctx: ChartTooltipContext) => string);
  showDataLabels?: boolean;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  strokeClass?: string; ariaLabel?: string; className?: string;
}

export default function ChartGauge(props: ChartGaugeProps) {
  useDefaultProps({
    value: 75, min: 0, max: 100, label: '', tooltip: '',
    showDataLabels: true,
    strokeClass: 'kd:stroke-chart-series-1', ariaLabel: 'Gauge chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-center kd:justify-start', props.className)}>
      <div class="kd:relative kd:flex kd:flex-col kd:items-center kd:justify-center">
        <div
          data-floating-anchor
          onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).tooltipText, label: props.label || props.ariaLabel, data: getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue) })}
          onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
          class="kd:relative kd:flex kd:items-end kd:justify-center"
        >
          <svg class="kd:h-28 kd:w-48 kd:shrink-0 kd:overflow-visible" viewBox="0 0 120 68" role="img" aria-label={props.ariaLabel}>
            <path d={getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).arcPath} fill="none" class="kd:stroke-background-muted" stroke-width="12" stroke-linecap="butt" />
            <path
              d={getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).arcPath}
              fill="none"
              class={props.strokeClass}
              stroke-width="12"
              stroke-linecap="butt"
              stroke-dasharray={getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).dashArray}
            />
          </svg>
          <Show when={props.showDataLabels}>
            <span class="kd:absolute kd:bottom-1 kd:text-center kd:text-2xl kd:font-semibold kd:text-foreground-default">
              {props.label || getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).displayValue}
            </span>
          </Show>
        </div>
        <div class="kd:flex kd:w-44 kd:flex-row kd:items-center kd:justify-between kd:px-1">
          <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">{getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).minLabel}</span>
          <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">{getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).maxLabel}</span>
        </div>
      </div>
    </div>
  );
}

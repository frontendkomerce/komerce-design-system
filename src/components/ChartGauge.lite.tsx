import { useDefaultProps, Show } from '@builder.io/mitosis';
import { cn, getChartGaugeState, type ChartTooltipContext } from './utils';
import Tooltip from './Tooltip.lite';

export interface ChartGaugeProps {
  value?: number; min?: number; max?: number; label?: string; tooltip?: string | ((ctx: ChartTooltipContext) => string);
  showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  strokeClass?: string; ariaLabel?: string; className?: string;
}

export default function ChartGauge(props: ChartGaugeProps) {
  useDefaultProps({
    value: 75, min: 0, max: 100, label: '', tooltip: '',
    showDataLabels: true, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '',
    strokeClass: 'kd:stroke-chart-series-1', ariaLabel: 'Gauge chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-center kd:justify-start', props.className)}>
      <div class="kd:relative kd:flex kd:flex-col kd:items-center kd:justify-center">
        <Tooltip focusable={false} text={getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName}>
          <div class="kd:relative kd:flex kd:items-end kd:justify-center">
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
        </Tooltip>
        <div class="kd:flex kd:w-44 kd:flex-row kd:items-center kd:justify-between kd:px-1">
          <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">{getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).minLabel}</span>
          <span class="kd:text-xs kd:font-normal kd:text-foreground-muted">{getChartGaugeState(props.value, props.min, props.max, props.tooltip, props.formatTooltip, props.formatValue).maxLabel}</span>
        </div>
      </div>
    </div>
  );
}

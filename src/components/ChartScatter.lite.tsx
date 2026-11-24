import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, formatChartValue, getChartScatterState, type ChartTooltipContext } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartScatterPoint { label?: string; x: number; y: number; series?: number; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartScatterProps {
  data?: ChartScatterPoint[]; yTicks?: number[]; xTicks?: number[]; maxX?: number; maxY?: number;
  seriesNames?: string[]; seriesColors?: string[]; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showGridLines?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  ariaLabel?: string; className?: string;
}

export default function ChartScatter(props: ChartScatterProps) {
  useDefaultProps({
    data: [], yTicks: [], xTicks: [], maxX: 100, maxY: 100,
    seriesNames: undefined, seriesColors: undefined, hideZeroDataLabels: false, dataLabelBadge: false,
    showGridLines: true, showDataLabels: false, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '', ariaLabel: 'Scatter chart', className: '',
  });

  return (
    <div class={cn('flex w-full flex-col items-start justify-start gap-3', props.className)}>
      <div class="flex w-full flex-row items-end justify-start gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}>
          <div class="flex h-40 w-auto min-w-7 flex-col items-end justify-between">
            <For each={props.yTicks}>{(tick: number) => <span key={tick} class="whitespace-nowrap text-right text-xs font-normal text-foreground-muted">{formatChartValue(tick, props.formatValue)}</span>}</For>
          </div>
        </Show>
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <div role="img" aria-label={props.ariaLabel} class="relative flex h-40 flex-1 flex-col items-start justify-start">
          <Show when={props.showGridLines}>
            <div class="pointer-events-none absolute inset-0 flex flex-col justify-between">
              <div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-default" />
            </div>
          </Show>
          <For each={getChartScatterState(props.data, props.maxX, props.maxY, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).points}>
            {(pt) => (
              <div key={pt.key} class="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: pt.left, top: pt.top }}>
                <Show when={props.showDataLabels && pt.showDataLabel}>
                  <span class={cn('pointer-events-none absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2 whitespace-nowrap text-xs font-medium', props.dataLabelBadge ? cn('rounded-full px-1.5 py-0.5 text-kd-primary-foreground shadow-xs', pt.colorClass) : 'text-foreground-muted')} style={props.dataLabelBadge && pt.colorStyle ? { backgroundColor: pt.colorStyle } : undefined}>{pt.label}</span>
                </Show>
                <Tooltip focusable={false} text={pt.tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName}>
                  <span class="flex h-5 w-5 items-center justify-center">
                    <span class={cn('block h-2 w-2 rounded-full transition-transform motion-reduce:transition-none duration-150 group-hover:scale-150', pt.colorClass)} style={pt.colorStyle ? { backgroundColor: pt.colorStyle } : undefined} />
                  </span>
                </Tooltip>
              </div>
            )}
          </For>
        </div>
      </div>
      <Show when={props.xTicks && props.xTicks.length > 0}>
        <div class="flex w-full flex-row items-start justify-start gap-2">
          <Show when={props.yTicks && props.yTicks.length > 0}><div class="h-px w-7" /></Show>
          <div class="flex flex-1 flex-row items-start justify-between">
            <For each={props.xTicks}>{(xTick: number) => <span key={xTick} class="text-xs font-normal text-foreground-muted">{formatChartValue(xTick, props.formatValue)}</span>}</For>
          </div>
        </div>
      </Show>
    </div>
  );
}

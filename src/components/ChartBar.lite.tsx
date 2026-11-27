import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, formatChartValue, getChartBarState, sliceChartWindow, handleTooltipFocus, handleTooltipLeave, getTooltipPlacement, type ChartTooltipContext, type ChartPointHoverEvent, type ChartZoomRange } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartBarProps {
  data?: ChartDataPoint[]; yTicks?: number[]; maxValue?: number; zoomRange?: ChartZoomRange; stacked?: boolean;
  seriesNames?: string[]; seriesColors?: string[]; sharedTooltip?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showGridLines?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string; formatYTick?: (value: number) => string; onPointHover?: (event: ChartPointHoverEvent | null) => void;
  barColorClass?: string; ariaLabel?: string; className?: string;
}

export default function ChartBar(props: ChartBarProps) {
  useDefaultProps({
    data: [], yTicks: [], maxValue: 0, zoomRange: undefined, stacked: false,
    seriesNames: undefined, seriesColors: undefined, sharedTooltip: false, hideZeroDataLabels: false, dataLabelBadge: false,
    showGridLines: true, showDataLabels: false, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '',
    barColorClass: 'bg-chart-series-1', ariaLabel: 'Bar chart', className: '',
  });

  return (
    <div class={cn('flex w-full flex-col items-start justify-start gap-2', props.className)}>
      <div class="flex w-full flex-row items-end justify-start gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}>
          <div class="flex h-40 w-auto min-w-7 flex-col items-end justify-between">
            <For each={props.yTicks}>
              {(tick: number) => <span key={tick} class="whitespace-nowrap text-right text-xs font-normal text-foreground-muted">{formatChartValue(tick, props.formatYTick || props.formatValue)}</span>}
            </For>
          </div>
        </Show>
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <div role="img" aria-label={props.ariaLabel} class="relative flex h-40 flex-1 flex-col items-start justify-between">
          <Show when={props.showGridLines}>
            <div class="pointer-events-none absolute inset-0 flex flex-col justify-between">
              <div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-subtle" /><div class="h-px w-full bg-border-default" />
            </div>
          </Show>
          <div class="relative flex h-full w-full flex-row items-end justify-between gap-3 px-2">
            <For each={getChartBarState(sliceChartWindow(props.data, props.zoomRange), props.barColorClass, props.stacked, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
              {(row) => (
                <div key={row.key} data-floating-anchor onMouseEnter={(event) => (props.onPointHover ? props.onPointHover({ anchor: event.currentTarget, label: row.sharedTooltip.label, items: row.sharedTooltip.items, data: row.sharedTooltip }) : props.sharedTooltip && handleTooltipFocus(event))} onMouseLeave={(event) => (props.onPointHover ? props.onPointHover(null) : props.sharedTooltip && handleTooltipLeave(event))} class={cn('group/col relative flex h-full flex-1 flex-col items-center justify-end gap-1 rounded-kd-xs transition-colors motion-reduce:transition-none duration-150', (props.sharedTooltip || props.onPointHover) && 'hover:bg-background-muted/40')}>
                  <Show when={(props.sharedTooltip || props.onPointHover) && props.showTooltip}><div class="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border-default opacity-0 transition-opacity motion-reduce:transition-none duration-150 group-hover/col:opacity-100" /></Show>
                  <Show when={props.sharedTooltip && props.showTooltip && !props.onPointHover}><div role="tooltip" data-floating={getTooltipPlacement(props.tooltipPosition, 'center')} data-floating-offset="8" data-floating-flip="any" class={cn('pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 flex min-w-32 -translate-x-1/2 flex-col gap-1 rounded-kd-lg border border-border-default bg-background-default p-2 text-xs shadow-md opacity-0 transition-[opacity,visibility] motion-reduce:transition-none duration-150 data-[reference-hidden=true]:invisible group-hover/col:visible group-hover/col:opacity-100', props.tooltipClassName)}>
                    <span class="font-semibold text-foreground-default">{row.sharedTooltip.label}</span>
                    <For each={row.sharedTooltip.items}>{(item) => <div key={item.key} class="flex items-center justify-between gap-3"><span class="flex items-center gap-1.5 text-foreground-muted"><span class={cn('h-2 w-2 shrink-0 rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="font-medium text-foreground-default">{item.displayValue}</span></div>}</For>
                  </div></Show>
                  <Show when={props.showDataLabels && row.showDataLabel}>
                    <span class={cn('text-xs font-medium', props.dataLabelBadge ? cn('rounded-full px-1.5 py-0.5 text-kd-primary-foreground shadow-xs', row.bars[0]?.colorClass) : 'text-foreground-default')} style={props.dataLabelBadge && row.bars[0]?.colorStyle ? { backgroundColor: row.bars[0]?.colorStyle } : undefined}>{row.displayValue}</span>
                  </Show>
                  <div class={cn('relative z-10 flex w-full flex-1', props.stacked ? 'flex-col-reverse justify-start' : 'flex-row items-end justify-center gap-1')}>
                    <For each={row.bars}>
                      {(bar) => (
                        <div key={bar.key} class="w-full" style={{ height: bar.height }}>
                          <Tooltip focusable={false} text={bar.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip && !props.onPointHover ? undefined : false} contentClassName={props.tooltipClassName} className="h-full w-full">
                            <div class={cn('h-full w-full transition-all motion-reduce:transition-none duration-150', !props.stacked && 'rounded-t-kd-xs', bar.colorClass)} style={bar.colorStyle ? { backgroundColor: bar.colorStyle } : undefined} />
                          </Tooltip>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
      <div class="flex w-full flex-row items-start justify-start gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}><div class="h-px w-7" /></Show>
        <div class="flex flex-1 flex-row items-start justify-between px-2">
          <For each={sliceChartWindow(props.data, props.zoomRange)}>
            {(item: ChartDataPoint) => <span key={item.label} class="flex-1 text-center text-xs font-normal text-foreground-muted">{item.label}</span>}
          </For>
        </div>
      </div>
    </div>
  );
}

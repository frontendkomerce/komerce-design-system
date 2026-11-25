import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, formatChartValue, getChartBarState, sliceChartWindow, type ChartTooltipContext, type ChartZoomRange } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartBarProps {
  data?: ChartDataPoint[]; yTicks?: number[]; maxValue?: number; zoomRange?: ChartZoomRange; stacked?: boolean;
  seriesNames?: string[]; seriesColors?: string[]; sharedTooltip?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showGridLines?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string; formatYTick?: (value: number) => string;
  barColorClass?: string; ariaLabel?: string; className?: string;
}

export default function ChartBar(props: ChartBarProps) {
  useDefaultProps({
    data: [], yTicks: [], maxValue: 0, zoomRange: undefined, stacked: false,
    seriesNames: undefined, seriesColors: undefined, sharedTooltip: false, hideZeroDataLabels: false, dataLabelBadge: false,
    showGridLines: true, showDataLabels: false, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '',
    barColorClass: 'kd:bg-chart-series-1', ariaLabel: 'Bar chart', className: '',
  });

  return (
    <div data-kd class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-2', props.className)}>
      <div class="kd:flex kd:w-full kd:flex-row kd:items-end kd:justify-start kd:gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}>
          <div class="kd:flex kd:h-40 kd:w-auto kd:min-w-7 kd:flex-col kd:items-end kd:justify-between">
            <For each={props.yTicks}>
              {(tick: number) => <span key={tick} class="kd:whitespace-nowrap kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{formatChartValue(tick, props.formatYTick || props.formatValue)}</span>}
            </For>
          </div>
        </Show>
        <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
        <div role="img" aria-label={props.ariaLabel} class="kd:relative kd:flex kd:h-40 kd:flex-1 kd:flex-col kd:items-start kd:justify-between">
          <Show when={props.showGridLines}>
            <div class="kd:pointer-events-none kd:absolute kd:inset-0 kd:flex kd:flex-col kd:justify-between">
              <div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-subtle" /><div class="kd:h-px kd:w-full kd:bg-border-default" />
            </div>
          </Show>
          <div class="kd:relative kd:flex kd:h-full kd:w-full kd:flex-row kd:items-end kd:justify-between kd:gap-3 kd:px-2">
            <For each={getChartBarState(sliceChartWindow(props.data, props.zoomRange), props.barColorClass, props.stacked, props.maxValue, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
              {(row) => (
                <div key={row.key} class={cn('kd:group/col kd:relative kd:flex kd:h-full kd:flex-1 kd:flex-col kd:items-center kd:justify-end kd:gap-1 kd:rounded-kd-xs kd:transition-colors kd:motion-reduce:transition-none kd:duration-150', props.sharedTooltip && 'kd:hover:bg-background-muted/40')}>
                  <Show when={props.sharedTooltip && props.showTooltip}>
                    <div class="kd:pointer-events-none kd:absolute kd:inset-y-0 kd:left-1/2 kd:w-px kd:-translate-x-1/2 kd:bg-border-default kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-150 kd:group-hover/col:opacity-100" />
                    <div class={cn('kd:pointer-events-none kd:invisible kd:absolute kd:bottom-full kd:left-1/2 kd:z-30 kd:mb-2 kd:flex kd:min-w-32 kd:-translate-x-1/2 kd:flex-col kd:gap-1 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2 kd:text-xs kd:shadow-md kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-150 kd:group-hover/col:visible kd:group-hover/col:opacity-100', props.tooltipClassName)}>
                      <span class="kd:font-semibold kd:text-foreground-default">{row.sharedTooltip.label}</span>
                      <For each={row.sharedTooltip.items}>{(item) => <div key={item.key} class="kd:flex kd:items-center kd:justify-between kd:gap-3"><span class="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted"><span class={cn('kd:h-2 kd:w-2 kd:shrink-0 kd:rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="kd:font-medium kd:text-foreground-default">{item.displayValue}</span></div>}</For>
                    </div>
                  </Show>
                  <Show when={props.showDataLabels && row.showDataLabel}>
                    <span class={cn('kd:text-xs kd:font-medium', props.dataLabelBadge ? cn('kd:rounded-full kd:px-1.5 kd:py-0.5 kd:text-kd-primary-foreground kd:shadow-xs', row.bars[0]?.colorClass) : 'kd:text-foreground-default')} style={props.dataLabelBadge && row.bars[0]?.colorStyle ? { backgroundColor: row.bars[0]?.colorStyle } : undefined}>{row.displayValue}</span>
                  </Show>
                  <div class={cn('kd:relative kd:z-10 kd:flex kd:w-full kd:flex-1', props.stacked ? 'kd:flex-col-reverse kd:justify-start' : 'kd:flex-row kd:items-end kd:justify-center kd:gap-1')}>
                    <For each={row.bars}>
                      {(bar) => (
                        <div key={bar.key} class="kd:w-full" style={{ height: bar.height }}>
                          <Tooltip focusable={false} text={bar.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip ? undefined : false} contentClassName={props.tooltipClassName} className="kd:h-full kd:w-full">
                            <div class={cn('kd:h-full kd:w-full kd:transition-all kd:motion-reduce:transition-none kd:duration-150', !props.stacked && 'kd:rounded-t-kd-xs', bar.colorClass)} style={bar.colorStyle ? { backgroundColor: bar.colorStyle } : undefined} />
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
      <div class="kd:flex kd:w-full kd:flex-row kd:items-start kd:justify-start kd:gap-2">
        <Show when={props.yTicks && props.yTicks.length > 0}><div class="kd:h-px kd:w-7" /></Show>
        <div class="kd:flex kd:flex-1 kd:flex-row kd:items-start kd:justify-between kd:px-2">
          <For each={sliceChartWindow(props.data, props.zoomRange)}>
            {(item: ChartDataPoint) => <span key={item.label} class="kd:flex-1 kd:text-center kd:text-xs kd:font-normal kd:text-foreground-muted">{item.label}</span>}
          </For>
        </div>
      </div>
    </div>
  );
}

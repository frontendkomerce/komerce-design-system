import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartHorizontalBarState, handleTooltipFocus, handleTooltipLeave, getTooltipPlacement, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartHorizontalBarProps {
  data?: ChartDataPoint[]; maxValue?: number; valueSuffix?: string; stacked?: boolean;
  seriesNames?: string[]; seriesColors?: string[]; sharedTooltip?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showLabels?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  barColorClass?: string; barClassName?: string; ariaLabel?: string; className?: string;
}

export default function ChartHorizontalBar(props: ChartHorizontalBarProps) {
  useDefaultProps({
    data: [], maxValue: 100, valueSuffix: '%', stacked: false,
    seriesNames: undefined, seriesColors: undefined, sharedTooltip: false, hideZeroDataLabels: false, dataLabelBadge: false,
    showLabels: true, showDataLabels: true, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '',
    barColorClass: 'bg-chart-series-1', barClassName: 'h-5 rounded-kd-sm', ariaLabel: 'Horizontal bar chart', className: '',
  });

  return (
    <div role="figure" aria-label={props.ariaLabel} class={cn('flex w-full flex-col items-start justify-start gap-3', props.className)}>
      <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
      <Show when={props.stacked}>
        <div class="flex w-full flex-row items-center gap-0.5">
          <For each={getChartHorizontalBarState(props.data, props.barColorClass, props.maxValue, props.valueSuffix, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
            {(row) => (
              <div key={row.key} style={{ width: row.shareWidth }}>
                <Tooltip focusable={false} text={row.tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName} className="w-full">
                  <div class={cn('h-2 w-full rounded-kd-xs transition-all motion-reduce:transition-none duration-150', row.seriesColorClass, props.barClassName)} style={row.colorStyle ? { backgroundColor: row.colorStyle } : undefined} />
                </Tooltip>
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={!props.stacked}>
        <For each={getChartHorizontalBarState(props.data, props.barColorClass, props.maxValue, props.valueSuffix, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
          {(row) => (
            <div key={row.key} data-floating-anchor onMouseEnter={(event) => (props.onPointHover ? props.onPointHover({ anchor: event.currentTarget, label: row.sharedTooltip.label, items: row.sharedTooltip.items, data: row.sharedTooltip }) : props.sharedTooltip && handleTooltipFocus(event))} onMouseLeave={(event) => (props.onPointHover ? props.onPointHover(null) : props.sharedTooltip && handleTooltipLeave(event))} class={cn('group/col relative flex w-full flex-row items-center justify-start gap-2 rounded-kd-xs transition-colors motion-reduce:transition-none duration-150', (props.sharedTooltip || props.onPointHover) && 'hover:bg-background-muted/40')}>
              <Show when={props.sharedTooltip && props.showTooltip && !props.onPointHover}>
                <div role="tooltip" data-floating={getTooltipPlacement(props.tooltipPosition, 'center')} data-floating-offset="8" data-floating-flip="any" class={cn('pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-1.5 flex min-w-32 -translate-x-1/2 flex-col gap-1 rounded-kd-lg border border-border-default bg-background-default p-2 text-xs shadow-md opacity-0 transition-[opacity,visibility] motion-reduce:transition-none duration-150 data-[reference-hidden=true]:invisible group-hover/col:visible group-hover/col:opacity-100', props.tooltipClassName)}>
                  <span class="font-semibold text-foreground-default">{row.sharedTooltip.label}</span>
                  <For each={row.sharedTooltip.items}>{(item) => <div key={item.key} class="flex items-center justify-between gap-3"><span class="flex items-center gap-1.5 text-foreground-muted"><span class={cn('h-2 w-2 shrink-0 rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="font-medium text-foreground-default">{item.displayValue}</span></div>}</For>
                </div>
              </Show>
              <Show when={props.showLabels}>
                <span class="w-16 shrink-0 truncate text-right text-xs font-normal text-foreground-muted">{row.label}</span>
              </Show>
              <div class="flex flex-1 flex-col gap-1">
                <For each={row.bars}>
                  {(bar) => (
                    <div key={bar.key} class="flex w-full flex-row items-center gap-2">
                      <Tooltip focusable={false} text={bar.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip && !props.onPointHover ? undefined : false} contentClassName={props.tooltipClassName} className="flex-1">
                        <div class={cn('flex w-full flex-row items-center justify-start bg-background-muted', props.barClassName)}>
                          <div class={cn('h-full rounded-kd-sm transition-all motion-reduce:transition-none duration-150', bar.colorClass)} style={bar.colorStyle ? { width: bar.width, backgroundColor: bar.colorStyle } : { width: bar.width }} />
                        </div>
                      </Tooltip>
                      <Show when={props.showDataLabels && bar.showDataLabel}>
                        <span class={cn('min-w-9 shrink-0 text-right text-xs font-medium', props.dataLabelBadge ? cn('rounded-full px-1.5 py-0.5 text-center text-kd-primary-foreground shadow-xs', bar.colorClass) : 'text-foreground-default')} style={props.dataLabelBadge && bar.colorStyle ? { backgroundColor: bar.colorStyle } : undefined}>{bar.displayValue}</span>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </div>
          )}
        </For>
      </Show>
    </div>
  );
}

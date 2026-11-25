import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartHorizontalBarState, type ChartTooltipContext } from './utils';
import Tooltip from './Tooltip.lite';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartHorizontalBarProps {
  data?: ChartDataPoint[]; maxValue?: number; valueSuffix?: string; stacked?: boolean;
  seriesNames?: string[]; seriesColors?: string[]; sharedTooltip?: boolean; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showLabels?: boolean; showDataLabels?: boolean; showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'; tooltipClassName?: string;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  barColorClass?: string; barClassName?: string; ariaLabel?: string; className?: string;
}

export default function ChartHorizontalBar(props: ChartHorizontalBarProps) {
  useDefaultProps({
    data: [], maxValue: 100, valueSuffix: '%', stacked: false,
    seriesNames: undefined, seriesColors: undefined, sharedTooltip: false, hideZeroDataLabels: false, dataLabelBadge: false,
    showLabels: true, showDataLabels: true, showTooltip: true, tooltipPosition: 'top', tooltipClassName: '',
    barColorClass: 'kd:bg-chart-series-1', barClassName: 'kd:h-5 kd:rounded-kd-sm', ariaLabel: 'Horizontal bar chart', className: '',
  });

  return (
    <div data-kd role="figure" aria-label={props.ariaLabel} class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
      <Show when={props.stacked}>
        <div class="kd:flex kd:w-full kd:flex-row kd:items-center kd:gap-0.5">
          <For each={getChartHorizontalBarState(props.data, props.barColorClass, props.maxValue, props.valueSuffix, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
            {(row) => (
              <div key={row.key} style={{ width: row.shareWidth }}>
                <Tooltip focusable={false} text={row.tooltipText} position={props.tooltipPosition} open={props.showTooltip ? undefined : false} contentClassName={props.tooltipClassName} className="kd:w-full">
                  <div class={cn('kd:h-2 kd:w-full kd:rounded-kd-xs kd:transition-all kd:motion-reduce:transition-none kd:duration-150', row.seriesColorClass, props.barClassName)} style={row.colorStyle ? { backgroundColor: row.colorStyle } : undefined} />
                </Tooltip>
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={!props.stacked}>
        <For each={getChartHorizontalBarState(props.data, props.barColorClass, props.maxValue, props.valueSuffix, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
          {(row) => (
            <div key={row.key} class={cn('kd:group/col kd:relative kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:rounded-kd-xs kd:transition-colors kd:motion-reduce:transition-none kd:duration-150', props.sharedTooltip && 'kd:hover:bg-background-muted/40')}>
              <Show when={props.sharedTooltip && props.showTooltip}>
                <div class={cn('kd:pointer-events-none kd:invisible kd:absolute kd:bottom-full kd:left-1/2 kd:z-30 kd:mb-1.5 kd:flex kd:min-w-32 kd:-translate-x-1/2 kd:flex-col kd:gap-1 kd:rounded-kd-lg kd:border kd:border-border-default kd:bg-background-default kd:p-2 kd:text-xs kd:shadow-md kd:opacity-0 kd:transition-opacity kd:motion-reduce:transition-none kd:duration-150 kd:group-hover/col:visible kd:group-hover/col:opacity-100', props.tooltipClassName)}>
                  <span class="kd:font-semibold kd:text-foreground-default">{row.sharedTooltip.label}</span>
                  <For each={row.sharedTooltip.items}>{(item) => <div key={item.key} class="kd:flex kd:items-center kd:justify-between kd:gap-3"><span class="kd:flex kd:items-center kd:gap-1.5 kd:text-foreground-muted"><span class={cn('kd:h-2 kd:w-2 kd:shrink-0 kd:rounded-full', item.colorClass)} style={item.colorStyle ? { backgroundColor: item.colorStyle } : undefined} />{item.name}</span><span class="kd:font-medium kd:text-foreground-default">{item.displayValue}</span></div>}</For>
                </div>
              </Show>
              <Show when={props.showLabels}>
                <span class="kd:w-16 kd:shrink-0 kd:truncate kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{row.label}</span>
              </Show>
              <div class="kd:flex kd:flex-1 kd:flex-col kd:gap-1">
                <For each={row.bars}>
                  {(bar) => (
                    <div key={bar.key} class="kd:flex kd:w-full kd:flex-row kd:items-center kd:gap-2">
                      <Tooltip focusable={false} text={bar.tooltipText} position={props.tooltipPosition} open={props.showTooltip && !props.sharedTooltip ? undefined : false} contentClassName={props.tooltipClassName} className="kd:flex-1">
                        <div class={cn('kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:bg-background-muted', props.barClassName)}>
                          <div class={cn('kd:h-full kd:rounded-kd-sm kd:transition-all kd:motion-reduce:transition-none kd:duration-150', bar.colorClass)} style={bar.colorStyle ? { width: bar.width, backgroundColor: bar.colorStyle } : { width: bar.width }} />
                        </div>
                      </Tooltip>
                      <Show when={props.showDataLabels && bar.showDataLabel}>
                        <span class={cn('kd:min-w-9 kd:shrink-0 kd:text-right kd:text-xs kd:font-medium', props.dataLabelBadge ? cn('kd:rounded-full kd:px-1.5 kd:py-0.5 kd:text-center kd:text-kd-primary-foreground kd:shadow-xs', bar.colorClass) : 'kd:text-foreground-default')} style={props.dataLabelBadge && bar.colorStyle ? { backgroundColor: bar.colorStyle } : undefined}>{bar.displayValue}</span>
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

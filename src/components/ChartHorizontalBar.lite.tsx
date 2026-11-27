import { useDefaultProps, For, Show } from '@builder.io/mitosis';
import { cn, getChartHorizontalBarState, type ChartTooltipContext, type ChartPointHoverEvent } from './utils';
import ChartDataTable from './ChartDataTable.lite';

export interface ChartDataPoint { label: string; value?: number; values?: number[]; tooltip?: string | ((ctx: ChartTooltipContext) => string); }

export interface ChartHorizontalBarProps {
  data?: ChartDataPoint[]; maxValue?: number; valueSuffix?: string; stacked?: boolean;
  seriesNames?: string[]; seriesColors?: string[]; hideZeroDataLabels?: boolean; dataLabelBadge?: boolean;
  showLabels?: boolean; showDataLabels?: boolean;
  formatTooltip?: (ctx: ChartTooltipContext) => string; formatValue?: (value: number) => string;
  onPointHover?: (event: ChartPointHoverEvent | null) => void;
  barColorClass?: string; barClassName?: string; ariaLabel?: string; className?: string;
}

export default function ChartHorizontalBar(props: ChartHorizontalBarProps) {
  useDefaultProps({
    data: [], maxValue: 100, valueSuffix: '%', stacked: false,
    seriesNames: undefined, seriesColors: undefined, hideZeroDataLabels: false, dataLabelBadge: false,
    showLabels: true, showDataLabels: true,
    barColorClass: 'kd:bg-chart-series-1', barClassName: 'kd:h-5 kd:rounded-kd-sm', ariaLabel: 'Horizontal bar chart', className: '',
  });

  return (
    <div data-kd role="figure" aria-label={props.ariaLabel} class={cn('kd:flex kd:w-full kd:flex-col kd:items-start kd:justify-start kd:gap-3', props.className)}>
      <ChartDataTable caption={props.ariaLabel} data={props.data} seriesNames={props.seriesNames} />
      <Show when={props.stacked}>
        <div class="kd:flex kd:w-full kd:flex-row kd:items-center kd:gap-0.5">
          <For each={getChartHorizontalBarState(props.data, props.barColorClass, props.maxValue, props.valueSuffix, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
            {(row) => (
              <div
                key={row.key}
                data-floating-anchor
                onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: row.tooltipText, label: row.sharedTooltip.label, items: row.sharedTooltip.items, data: row.sharedTooltip })}
                onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
                style={{ width: row.shareWidth }}
              >
                <div class={cn('kd:h-2 kd:w-full kd:rounded-kd-xs kd:transition-all kd:motion-reduce:transition-none kd:duration-150', row.seriesColorClass, props.barClassName)} style={row.colorStyle ? { backgroundColor: row.colorStyle } : undefined} />
              </div>
            )}
          </For>
        </div>
      </Show>
      <Show when={!props.stacked}>
        <For each={getChartHorizontalBarState(props.data, props.barColorClass, props.maxValue, props.valueSuffix, props.formatTooltip, props.formatValue, props.seriesNames, props.seriesColors, props.hideZeroDataLabels).rows}>
          {(row) => (
            <div
              key={row.key}
              onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: row.tooltipText, label: row.sharedTooltip.label, items: row.sharedTooltip.items, data: row.sharedTooltip })}
              onMouseLeave={() => props.onPointHover && props.onPointHover(null)}
              class={cn('kd:group/col kd:relative kd:flex kd:w-full kd:flex-row kd:items-center kd:justify-start kd:gap-2 kd:rounded-kd-xs kd:transition-colors kd:motion-reduce:transition-none kd:duration-150', props.onPointHover && 'kd:hover:bg-background-muted/40')}
            >
              <Show when={props.showLabels}>
                <span class="kd:w-16 kd:shrink-0 kd:truncate kd:text-right kd:text-xs kd:font-normal kd:text-foreground-muted">{row.label}</span>
              </Show>
              <div class="kd:flex kd:flex-1 kd:flex-col kd:gap-1">
                <For each={row.bars}>
                  {(bar) => (
                    <div key={bar.key} class="kd:flex kd:w-full kd:flex-row kd:items-center kd:gap-2">
                      <div class={cn('kd:flex kd:w-full kd:flex-1 kd:flex-row kd:items-center kd:justify-start kd:bg-background-muted', props.barClassName)}>
                        <div
                          data-floating-anchor
                          onMouseEnter={(event) => props.onPointHover && props.onPointHover({ anchor: event.currentTarget, text: bar.tooltipText, label: row.sharedTooltip.label, items: row.sharedTooltip.items, data: row.sharedTooltip })}
                          class={cn('kd:h-full kd:rounded-kd-sm kd:transition-all kd:motion-reduce:transition-none kd:duration-150', bar.colorClass)}
                          style={bar.colorStyle ? { width: bar.width, backgroundColor: bar.colorStyle } : { width: bar.width }}
                        />
                      </div>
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
